import { z } from "zod";
import { memberRoute } from "@/lib/server/member-route";
import { routes } from "@/lib/server/member-routes";
import {
  abandonOrder,
  cancelOrder,
  checkoutInfo,
  confirmPayment,
  moveOrder,
  openChat,
  openOrderChat,
  placeOrder,
  reviewBrand,
  saveBrand,
  saveProduct,
  sendChat,
  setProductStatus,
} from "@/lib/server/shop";
import { idShape, nothing, photoShape, words } from "@/lib/validation/shapes";

const withId = z.object({ id: idShape });
const phone = z.string().regex(/^[6-9]\d{9}$/);

const brand = z.object({
  name: words(2, 40),
  about: words(10, 300),
  logoUrl: photoShape.nullable(),
  city: words(2, 60),
  contactName: words(2, 60),
  phone,
  email: z.email().max(200),
  gstin: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/).nullable(),
});

const product = z.object({
  title: words(3, 80),
  description: z.string().trim().max(1500),
  categoryId: idShape,
  photos: z.array(photoShape).min(1).max(6),
  price: z.int().min(10).max(100_000),
  stock: z.int().min(0).max(10_000),
  coinPercent: z.int().min(0).max(50),
  fulfilment: z.array(z.enum(["ship", "pickup"])).min(1).max(2),
  shippingFee: z.int().min(0).max(2000),
  pickupAddress: words(10, 300).nullable(),
  returnPolicy: words(5, 300),
});

const address = z.object({
  name: words(2, 60),
  phone,
  line1: words(5, 120),
  line2: z.string().trim().max(120),
  city: words(2, 60),
  pincode: z.string().regex(/^[1-9]\d{5}$/),
});

export const POST = routes({
  info: memberRoute(nothing, () => checkoutInfo()),
  brand: memberRoute(brand, saveBrand),
  product: memberRoute(z.object({ id: idShape.nullable(), draft: product }), (uid, body) => saveProduct(uid, body.id, body.draft)),
  "product-status": memberRoute(withId.extend({ status: z.enum(["active", "paused", "removed"]) }), (uid, body) =>
    setProductStatus(uid, body.id, body.status),
  ),
  order: memberRoute(
    z.object({
      productId: idShape,
      quantity: z.int().min(1).max(10),
      coins: z.int().min(0).max(1_000_000),
      fulfilment: z.enum(["ship", "pickup"]),
      address: address.nullable(),
    }),
    placeOrder,
  ),
  paid: memberRoute(withId.extend({ paymentId: z.string().max(200), signature: z.string().max(200) }), (uid, body) =>
    confirmPayment(uid, body.id, body.paymentId, body.signature),
  ),
  abandon: memberRoute(withId, (uid, body) => abandonOrder(uid, body.id)),
  cancel: memberRoute(withId, (uid, body) => cancelOrder(uid, body.id)),
  move: memberRoute(withId.extend({ to: z.enum(["packed", "sent", "delivered"]), tracking: words(3, 200).nullable() }), (uid, body) =>
    moveOrder(uid, body.id, body.to, body.tracking),
  ),
  review: memberRoute(withId.extend({ stars: z.int().min(1).max(5), text: words(1, 300).nullable() }), (uid, body) =>
    reviewBrand(uid, body.id, body.stars, body.text),
  ),
  chat: memberRoute(z.object({ brandId: idShape }), (uid, body) => openChat(uid, body.brandId)),
  "order-chat": memberRoute(withId, (uid, body) => openOrderChat(uid, body.id)),
  message: memberRoute(withId.extend({ text: words(1, 1000) }), (uid, body) => sendChat(uid, body.id, body.text)),
});
