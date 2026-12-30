# 15. Disputes and refunds made at Razorpay

## What comes over unchanged

- Razorpay tells the store about a dispute and each change of its status. The store owner is told once for each change, with the day to answer by.
- An open dispute holds the order: nothing is shipped or cancelled, and Refund asks first. A lost dispute counts as money already given back.
- A refund made in Razorpay's dashboard reaches its order by itself.

Disputes reuse the old store's logic, as [step 11](11-razorpay.md) says.

## Requirements

- **DSP-1** On a Mac, Razorpay's messages can't arrive. The admin panel says so on the order's page in development, so nobody waits for one.
- **DSP-2** Each of the twelve events is tested with a signed sample, a repeated one, a late one and one for a payment the store doesn't know.
- **DSP-3** A refund made in the dashboard also appears at the next press of Refund, Cancel or Create shipment, without a message from Razorpay.
