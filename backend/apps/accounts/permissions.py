from apps.accounts.models import OrganizationMembership

# Roles permitted to read LGPD-restricted mobility notes (StudentNeed.mobility_notes)
OPERATIONAL_LGPD_ROLES = {
    OrganizationMembership.Role.ADMIN,
    OrganizationMembership.Role.FLEET_MANAGER,
    OrganizationMembership.Role.SCHOOL_DIRECTOR,
    OrganizationMembership.Role.MONITOR,
}


def get_user_organization_ids(user) -> list:
    if not user or not user.is_authenticated:
        return []
    return list(
        OrganizationMembership.objects.filter(
            user=user, is_active=True
        ).values_list("organization_id", flat=True)
    )


def get_user_primary_organization(user):
    if not user or not user.is_authenticated:
        return None
    membership = (
        OrganizationMembership.objects.filter(user=user, is_active=True)
        .select_related("organization")
        .first()
    )
    return membership.organization if membership else None


def can_view_mobility_notes(user) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    return OrganizationMembership.objects.filter(
        user=user,
        is_active=True,
        role__in=OPERATIONAL_LGPD_ROLES,
    ).exists()


class OrganizationScopedMixin:
    """
    Ensures multi-tenant isolation by filtering querysets to the authenticated
    user's active organizations (ADR-004 / US03).
    """

    organization_lookup = "organization_id"

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_superuser:
            return qs
        org_ids = get_user_organization_ids(user)
        return qs.filter(**{f"{self.organization_lookup}__in": org_ids})

    def perform_create(self, serializer):
        if (
            "organization" in serializer.fields
            and not serializer.validated_data.get("organization")
        ):
            org = get_user_primary_organization(self.request.user)
            if org:
                serializer.save(organization=org)
                return
        serializer.save()
