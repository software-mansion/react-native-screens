/**
 * Negates a boolean prop, keeping `undefined` so that the native default stays
 * in effect. Used where the public prop and the native one have opposite
 * polarity, e.g. `tabBarVisible` and `tabBarHidden`.
 */
export function negate(value: boolean | undefined): boolean | undefined {
  return value === undefined ? undefined : !value;
}
