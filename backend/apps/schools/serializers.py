from rest_framework import serializers

from apps.schools.models import Enrollment, School, TransportRequest, Vacancy


class SchoolSerializer(serializers.ModelSerializer):
    class Meta:
        model = School
        fields = [
            "id",
            "organization",
            "name",
            "address",
            "latitude",
            "longitude",
            "phone",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}


class VacancySerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True)
    available_total = serializers.IntegerField(read_only=True)
    available_accessible = serializers.IntegerField(read_only=True)

    class Meta:
        model = Vacancy
        fields = [
            "id",
            "school",
            "school_name",
            "school_year",
            "total_capacity",
            "accessible_capacity",
            "occupied_total",
            "occupied_accessible",
            "available_total",
            "available_accessible",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "school_name",
            "available_total",
            "available_accessible",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        total = attrs.get(
            "total_capacity",
            self.instance.total_capacity if self.instance else 0,
        )
        accessible = attrs.get(
            "accessible_capacity",
            self.instance.accessible_capacity if self.instance else 0,
        )
        if accessible > total:
            raise serializers.ValidationError(
                {
                    "accessible_capacity": "A capacidade adaptada não pode exceder a capacidade total."
                }
            )
        return attrs


class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    school_name = serializers.CharField(source="school.name", read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student",
            "student_name",
            "school",
            "school_name",
            "request",
            "start_date",
            "end_date",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "student_name",
            "school_name",
            "created_at",
            "updated_at",
        ]


class TransportRequestSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    school_name = serializers.CharField(source="school.name", read_only=True)
    wheelchair_type = serializers.SerializerMethodField()
    enrollment_id = serializers.SerializerMethodField()

    class Meta:
        model = TransportRequest
        fields = [
            "id",
            "student",
            "student_name",
            "school",
            "school_name",
            "vacancy",
            "pickup_address",
            "pickup_latitude",
            "pickup_longitude",
            "status",
            "wheelchair_type",
            "enrollment_id",
            "requested_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "student_name",
            "school_name",
            "wheelchair_type",
            "enrollment_id",
            "requested_at",
            "created_at",
            "updated_at",
        ]

    def get_wheelchair_type(self, obj):
        need = getattr(obj.student, "need", None)
        return need.wheelchair_type if need else "NONE"

    def get_enrollment_id(self, obj):
        enrollment = getattr(obj, "enrollment", None)
        return str(enrollment.id) if enrollment else None
