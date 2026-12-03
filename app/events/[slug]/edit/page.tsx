import { redirect } from "next/navigation";

export default async function OldEditPage({ params }: PageProps<"/events/[slug]/edit">) {
  redirect(`/admin?edit=${encodeURIComponent((await params).slug)}`);
}
