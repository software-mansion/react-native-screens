#pragma once

#include <react/renderer/componentregistry/ComponentDescriptorFactory.h>
#include <react/renderer/mounting/MountingOverrideDelegate.h>
#include <react/renderer/mounting/ShadowView.h>

#include <cstdint>
#include <functional>
#include <mutex>
#include <vector>

using namespace facebook::react;

// What a pulled mounting transaction does that the native stack has to know
// about before the transaction is mounted.
struct RNSPulledTransaction {
  SurfaceId surfaceId;

  // The RNSScreen views the transaction removes.
  std::vector<Tag> removedScreenTags;

  // The views the transaction inserts.
  std::vector<Tag> insertedTags;
};

struct RNSScreenRemovalListener : public MountingOverrideDelegate {
  RNSScreenRemovalListener() = default;

  // RN core lacks a `removeMountingOverrideDelegate` API, so this instance is
  // process-immortal and swaps its callback instead of being replaced. The
  // ownership token keeps a stale proxy's teardown from clearing a newer
  // proxy's listener.
  // See https://github.com/software-mansion/react-native-screens/pull/4413
  //
  // The callback is called for every pulled transaction that removes a screen
  // or inserts a view.
  uint64_t setListener(
      std::function<void(const RNSPulledTransaction &)> &&listenerFunction);
  void clearListener(uint64_t token);

  bool shouldOverridePullTransaction() const override;
  std::optional<MountingTransaction> pullTransaction(
      SurfaceId surfaceId,
      MountingTransaction::Number number,
      const TransactionTelemetry &telemetry,
      ShadowViewMutationList mutations) const override;

 private:
  mutable std::mutex listenerMutex_;
  std::function<void(const RNSPulledTransaction &)> listenerFunction_;
  uint64_t currentToken_{0};
};
