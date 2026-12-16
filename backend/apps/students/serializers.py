from rest_framework import serializers

from apps.accounts.permissions import can_view_mobility_notes
from apps.students.models import Guardian, Student, StudentGuardian, StudentNeed


class StudentNeedSerializer(serializers.ModelSerializer):
    wheelchair_type_display = serializers.CharField(
        source="get_wheelchair_type_display", read_only=True
    )

    class Meta:
        model = StudentNeed
        fields = [
            "id",
            "student",
            "wheelchair_type",
            "wheelchair_type_display",
            "requires_companion",
            "boarding_assistance",
            "mobility_notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "wheelchair_type_display", "created_at", "updated_at"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        user = getattr(request, "user", None)
        # LGPD compliance (US04 / ADR-004): restrict mobility_notes to authorized operational roles
        if not can_view_mobility_notes(user):
            data["mobility_notes"] = "[Acesso restrito — LGPD]"
        return data


class StudentNeedInlineSerializer(serializers.ModelSerializer):
    wheelchair_type_display = serializers.CharField(
        source="get_wheelchair_type_display", read_only=True
    )

    class Meta:
        model = StudentNeed
        fields = [
            "id",
            "wheelchair_type",
            "wheelchair_type_display",
            "requires_companion",
            "boarding_assistance",
            "mobility_notes",
        ]
        read_only_fields = ["id", "wheelchair_type_display"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if not can_view_mobility_notes(user):
            data["mobility_notes"] = "[Acesso restrito — LGPD]"
        return data


class GuardianSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guardian
        fields = [
            "id",
            "organization",
            "user",
            "full_name",
            "cpf",
            "phone",
            "email",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}


class StudentGuardianSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    guardian_name = serializers.CharField(source="guardian.full_name", read_only=True)
    guardian_phone = serializers.CharField(source="guardian.phone", read_only=True)

    class Meta:
        model = StudentGuardian
        fields = [
            "id",
            "student",
            "student_name",
            "guardian",
            "guardian_name",
            "guardian_phone",
            "relationship",
            "is_primary",
            "can_receive_notifications",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "student_name",
            "guardian_name",
            "guardian_phone",
            "created_at",
        ]


class StudentSerializer(serializers.ModelSerializer):
    need = StudentNeedInlineSerializer(required=False, allow_null=True)
    guardians = StudentGuardianSerializer(
        source="guardian_links", many=True, read_only=True
    )

    class Meta:
        model = Student
        fields = [
            "id",
            "organization",
            "full_name",
            "birth_date",
            "registration_number",
            "is_active",
            "need",
            "guardians",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "guardians", "created_at", "updated_at"]
        extra_kwargs = {"organization": {"required": False}}

    def create(self, validated_data):
        need_data = validated_data.pop("need", None)
        student = Student.objects.create(**validated_data)
        if need_data:
            StudentNeed.objects.create(student=student, **need_data)
        return student

    def update(self, instance, validated_data):
        need_data = validated_data.pop("need", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if need_data is not None:
            StudentNeed.objects.update_or_create(student=instance, defaults=need_data)
        return instance
