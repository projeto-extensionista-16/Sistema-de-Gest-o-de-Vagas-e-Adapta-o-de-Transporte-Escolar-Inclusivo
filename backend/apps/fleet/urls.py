from rest_framework.routers import DefaultRouter

from apps.fleet.views import DriverViewSet, MonitorViewSet, VehicleViewSet

router = DefaultRouter()
router.register("vehicles", VehicleViewSet, basename="vehicle")
router.register("drivers", DriverViewSet, basename="driver")
router.register("monitors", MonitorViewSet, basename="monitor")

urlpatterns = router.urls
