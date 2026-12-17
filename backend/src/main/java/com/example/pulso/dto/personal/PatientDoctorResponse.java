package com.example.pulso.dto.personal;

public record PatientDoctorResponse(
        Long id,
        String name,
        boolean active,
        Long specialtyId,
        String specialtyName
) {}
