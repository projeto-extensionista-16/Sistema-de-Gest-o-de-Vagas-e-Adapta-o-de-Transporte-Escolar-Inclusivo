from rest_framework.routers import DefaultRouter

from apps.schools.views import (
    EnrollmentViewSet,
    SchoolViewSet,
    TransportRequestViewSet,
    VacancyViewSet,
)

router = DefaultRouter()
router.register("schools", SchoolViewSet, basename="school")
router.register("vacancies", VacancyViewSet, basename="vacancy")
router.register("requests", TransportRequestViewSet, basename="transport-request")
router.register("enrollments", EnrollmentViewSet, basename="enrollment")

urlpatterns = router.urls
