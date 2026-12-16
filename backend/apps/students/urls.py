from rest_framework.routers import DefaultRouter

from apps.students.views import (
    GuardianViewSet,
    StudentGuardianViewSet,
    StudentNeedViewSet,
    StudentViewSet,
)

router = DefaultRouter()
router.register("students", StudentViewSet, basename="student")
router.register("guardians", GuardianViewSet, basename="guardian")
router.register("student-guardians", StudentGuardianViewSet, basename="student-guardian")
router.register("student-needs", StudentNeedViewSet, basename="student-need")

urlpatterns = router.urls
