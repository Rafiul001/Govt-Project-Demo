import { ADMIN_TYPE, ADMIN_TYPE_LABELS, type TAdminType } from "#/types";
import { Chip } from "@heroui/react";

type AdminTypeBadgeProps = {
  adminType: TAdminType;
};

/** Colored chip representing an admin's role. */
export function AdminTypeBadge({ adminType }: AdminTypeBadgeProps) {
  const isSuper = adminType === ADMIN_TYPE.SUPER_ADMIN;
  return (
    <Chip color={isSuper ? "accent" : "default"} size="sm" variant="soft">
      {ADMIN_TYPE_LABELS[adminType]}
    </Chip>
  );
}
