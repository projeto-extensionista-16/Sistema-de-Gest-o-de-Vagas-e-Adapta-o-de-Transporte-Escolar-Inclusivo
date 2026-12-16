from rest_framework import generics, permissions

from apps.accounts.serializers import UserProfileSerializer


class MeView(generics.RetrieveAPIView):
    """Returns the authenticated user's profile, active organization, and RBAC roles."""

    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
