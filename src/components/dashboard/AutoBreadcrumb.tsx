"use client";

import React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function toTitle(str: string) {
  return str.replace(/[-_]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

export default function AutoBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  const renderSegment = (
    segment: string,
    href: string,
    isLast: boolean,
    key: string
  ) => (
    <React.Fragment key={key}>
      <BreadcrumbItem>
        {isLast ? (
          <BreadcrumbPage>{toTitle(segment)}</BreadcrumbPage>
        ) : (
          <BreadcrumbLink asChild>
            <Link href={href}>{toTitle(segment)}</Link>
          </BreadcrumbLink>
        )}
      </BreadcrumbItem>
      {!isLast && <BreadcrumbSeparator />}
    </React.Fragment>
  );

  const items: React.ReactNode[] = [];

  if (segments.length <= 3) {
    segments.forEach((segment, index) => {
      const href = "/" + segments.slice(0, index + 1).join("/");
      const isLast = index === segments.length - 1;
      items.push(renderSegment(segment, href, isLast, href));
    });
  } else {
    // First segment
    const firstHref = "/" + segments[0];
    items.push(renderSegment(segments[0], firstHref, false, firstHref));

    // Ellipsis
    items.push(
      <BreadcrumbItem key="ellipsis">
        <span className="text-gray-400 px-2">...</span>
      </BreadcrumbItem>
    );
    items.push(<BreadcrumbSeparator key="ellipsis-sep" />);

    // Last 2 segments
    const lastSegments = segments.slice(-2);
    lastSegments.forEach((segment, index) => {
      const i = segments.length - 2 + index;
      const href = "/" + segments.slice(0, i + 1).join("/");
      const isLast = i === segments.length - 1;
      items.push(renderSegment(segment, href, isLast, href));
    });
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>{items}</BreadcrumbList>
    </Breadcrumb>
  );
}
