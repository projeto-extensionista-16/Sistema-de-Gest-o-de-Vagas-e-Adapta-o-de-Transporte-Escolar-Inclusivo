from rest_framework import serializers

from apps.accounts.models import OrganizationMembership, User
from apps.accounts.permissions import can_view_mobility_notes


class OrganizationMembershipSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(
        source="organization.name", read_only=True
    )
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta:
        model = OrganizationMembership
        fields = [
            "id",
            "organization",
            "organization_name",
            "role",
            "role_display",
            "is_active",
        ]
        read_only_fields = ["id", "organization_name", "role_display"]


class UserProfileSerializer(serializers.ModelSerializer):
    memberships = serializers.SerializerMethodField()
    primary_role = serializers.SerializerMethodField()
    primary_organization_id = serializers.SerializerMethodField()
    primary_organization_name = serializers.SerializerMethodField()
    can_view_sensitive_mobility_notes = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "is_active",
            "primary_role",
            "primary_organization_id",
            "primary_organization_name",
            "can_view_sensitive_mobility_notes",
            "memberships",
            "created_at",
        ]

    def get_memberships(self, obj):
        active = obj.memberships.filter(is_active=True).select_related("organization")
        return OrganizationMembershipSerializer(active, many=True).data

    def get_primary_role(self, obj):
        membership = obj.memberships.filter(is_active=True).first()
        if membership:
            return membership.role
        return "ADMIN" if obj.is_superuser else None

    def get_primary_organization_id(self, obj):
        membership = obj.memberships.filter(is_active=True).first()
        return str(membership.organization_id) if membership else None

    def get_primary_organization_name(self, obj):
        membership = (
            obj.memberships.filter(is_active=True)
            .select_related("organization")
            .first()
        )
        return membership.organization.name if membership else None

    def get_can_view_sensitive_mobility_notes(self, obj) -> bool:
        return can_view_mobility_notes(obj)
