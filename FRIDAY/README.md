# Join Fridays – Upsell A/B Test

## Implementation Overview

This implementation adds an upsell modal to the checkout experience. The modal is displayed when a user interacts with a configured plan option that is eligible for an upsell.

## How the Popup Is Triggered

The implementation uses event delegation on the document. A delegated click listener detects clicks on the configured plan elements.

When a user clicks an eligible plan:

1. The original selection behavior is intercepted.
2. The selected plan is stored as the original plan.
3. The upsell modal is displayed.
4. The user can either upgrade or continue with the originally selected plan.

This approach also works with dynamically rendered elements in the SPA.

## How Plan Selection Is Handled

The originally selected plan is stored before the popup is displayed.

### Upgrade

When the user clicks the Upgrade CTA:

- The upsell modal is closed.
- The upgraded plan is selected programmatically.
- The existing checkout flow continues using the website's normal plan-selection behavior.

### Decline

When the user clicks the decline option:

- The modal is closed.
- The originally selected plan is selected.
- The user continues the checkout flow with the plan they initially chose.

## SPA Navigation Handling

Since the website is a Single Page Application, the implementation handles dynamic navigation and DOM updates.

The solution supports:

- History API navigation
- Browser back and forward navigation
- Hash changes
- Dynamically rendered plan elements

Event delegation is used to avoid attaching duplicate listeners when the SPA re-renders parts of the page.

## Assumptions

- The existing website's plan-selection behavior should remain unchanged.
- The upsell experience is implemented as an additional layer over the existing checkout flow.
- The exact content copy, product name, pricing, and promotional messaging can be customized as allowed by the assignment.
- The final plan selectors and upgraded plan mapping are based on the structure available during implementation.

## Testing

The following flows were tested:

- Eligible plan interaction opens the upsell modal.
- Upgrade CTA selects the upgraded plan.
- Decline option preserves the originally selected plan.
- The popup remains functional after SPA navigation.
- The implementation is responsive across desktop and mobile layouts.