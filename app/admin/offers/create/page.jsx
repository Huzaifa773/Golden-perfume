// app/admin/offers/create/page.jsx
import OfferForm from "@/components/admin/OfferForm";

export const metadata = {
  title: "Create Offer | Admin | Maison Charcoal",
};

export default function CreateOfferPage() {
  return <OfferForm mode="create" />;
}
