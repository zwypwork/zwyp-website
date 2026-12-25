"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { setReportStatus, subscribeReports } from "@/lib/firebase/admin";
import { setListingStatus } from "@/lib/firebase/listings";
import { REPORT_REASONS } from "@/lib/firebase/safety";
import { timeAgo } from "@/lib/market/format";
import { useIsAdmin } from "@/stores/market-store";
import type { Report, ReportTarget } from "@/types/market";
import { EmptyState, PageLoader, PageTitle } from "./page-bits";
import { StatusPill } from "./status-pill";

const TARGET: Record<ReportTarget, { label: string; page: string }> = {
  listing: { label: "Listing", page: "/listings/" },
  user: { label: "Member", page: "/members/" },
  product: { label: "Product", page: "/shop/products/" },
  brand: { label: "Brand", page: "/shop/brands/" },
  order: { label: "Order", page: "/shop/orders/" },
  post: { label: "Post", page: "/community/" },
  comment: { label: "Comment", page: "/community/" },
};

/** Reports queue for admins: remove a listing, or close the report. */
export function AdminView() {
  const isAdmin = useIsAdmin();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    return subscribeReports(setReports, (error) => console.error("Reports failed", error));
  }, [isAdmin]);

  if (!isAdmin) {
    return <EmptyState title="Admins only" body="Ask the Zwyp team to add your account to the admins list." />;
  }
  if (!reports) return <PageLoader label="Loading reports" />;

  async function act(report: Report, action: "remove" | "resolved" | "dismissed") {
    setBusy(`${report.id}-${action}`);
    try {
      if (action === "remove") {
        await setListingStatus(report.targetId, "removed");
        await setReportStatus(report.id, "resolved");
      } else {
        await setReportStatus(report.id, action);
      }
    } catch (error) {
      console.error("Admin action failed", error);
    } finally {
      setBusy(null);
    }
  }

  const reasonLabel = (id: string) => REPORT_REASONS.find((reason) => reason.id === id)?.label ?? id;

  return (
    <>
      <PageTitle title="Reports" tone="ink" />
      {reports.length === 0 ? (
        <EmptyState title="No reports" body="Reports from members appear here." />
      ) : (
        <ul className="flex flex-col gap-3">
          {reports.map((report) => (
            <li key={report.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
              <div className="flex flex-wrap items-center gap-3">
                <StatusPill tone={report.status === "open" ? "marigold" : "muted"}>{report.status}</StatusPill>
                <span className="text-sm text-muted">{timeAgo(report.createdAt)}</span>
              </div>
              <p className="text-[15px] text-ink">
                <Link
                  href={TARGET[report.targetType].page + report.targetId.split("_")[0]}
                  className="font-semibold text-violet hover:underline"
                >
                  {TARGET[report.targetType].label}: {report.targetLabel}
                </Link>
                {" for "}
                {reasonLabel(report.reason).toLowerCase()}
              </p>
              {report.details && <p className="text-sm text-muted">{report.details}</p>}
              {report.status === "open" && (
                <div className="flex flex-wrap gap-2">
                  {report.targetType === "listing" && (
                    <Button size="sm" loading={busy === `${report.id}-remove`} onClick={() => act(report, "remove")}>
                      Remove listing
                    </Button>
                  )}
                  <Button variant="secondary" size="sm" loading={busy === `${report.id}-resolved`} onClick={() => act(report, "resolved")}>
                    Mark resolved
                  </Button>
                  <Button variant="ghost" size="sm" loading={busy === `${report.id}-dismissed`} onClick={() => act(report, "dismissed")}>
                    Dismiss
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
