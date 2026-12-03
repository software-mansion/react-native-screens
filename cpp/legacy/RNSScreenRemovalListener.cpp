#include "RNSScreenRemovalListener.h"
#include <react/renderer/mounting/ShadowViewMutation.h>
#include <cstring>
#include <utility>
using namespace facebook::react;

namespace {

bool isScreen(const ShadowView &shadowView) {
  // When using RNSModalScreen on Android it should be added here.
  return shadowView.componentName != nullptr &&
      std::strcmp(shadowView.componentName, "RNSScreen") == 0;
}

RNSPulledTransaction describe(
    SurfaceId surfaceId,
    const ShadowViewMutationList &mutations) {
  RNSPulledTransaction transaction{surfaceId, {}, {}};
  for (const ShadowViewMutation &mutation : mutations) {
    if (mutation.type == ShadowViewMutation::Type::Insert) {
      transaction.insertedTags.push_back(mutation.newChildShadowView.tag);
    } else if (
        mutation.type == ShadowViewMutation::Type::Remove &&
        isScreen(mutation.oldChildShadowView)) {
      // We report the screen even if it has not been owned by RNSScreenStack
      // as since RN 0.78 we do not have enough information here. This final
      // filter is applied later in NativeProxy.
      transaction.removedScreenTags.push_back(mutation.oldChildShadowView.tag);
    }
  }
  return transaction;
}

} // namespace

uint64_t RNSScreenRemovalListener::setListener(
    std::function<void(const RNSPulledTransaction &)> &&listenerFunction) {
  std::lock_guard<std::mutex> lock(listenerMutex_);
  listenerFunction_ = std::move(listenerFunction);
  return ++currentToken_;
}

void RNSScreenRemovalListener::clearListener(uint64_t token) {
  std::lock_guard<std::mutex> lock(listenerMutex_);
  if (token == currentToken_) {
    listenerFunction_ = nullptr;
  }
}

std::optional<MountingTransaction> RNSScreenRemovalListener::pullTransaction(
    SurfaceId surfaceId,
    MountingTransaction::Number transactionNumber,
    const TransactionTelemetry &telemetry,
    ShadowViewMutationList mutations) const {
  // Copy under the lock, invoke outside it: the callback makes a JNI call and
  // must not run while holding a lock the module thread also takes.
  std::function<void(const RNSPulledTransaction &)> listener;
  {
    std::lock_guard<std::mutex> lock(listenerMutex_);
    listener = listenerFunction_;
  }

  if (!listener) {
    // Orphaned between module teardown and the next install: pass the
    // transaction through untouched.
    return MountingTransaction{
        surfaceId, transactionNumber, std::move(mutations), telemetry};
  }

  const RNSPulledTransaction transaction = describe(surfaceId, mutations);
  if (!transaction.removedScreenTags.empty() ||
      !transaction.insertedTags.empty()) {
    listener(transaction);
  }

  return MountingTransaction{
      surfaceId, transactionNumber, std::move(mutations), telemetry};
}

bool RNSScreenRemovalListener::shouldOverridePullTransaction() const {
  return true;
}
