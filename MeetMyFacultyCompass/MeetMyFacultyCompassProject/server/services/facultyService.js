
// Module 1 - Function 2: Faculty Expertise Profile
// Owner: Makib

import User from '../models/User.js';
import { httpError, publicUser } from '../utils/http.js';
import { updateOwnProfile } from './userService.js';

// Get own faculty profile
export async function getOwnFacultyProfile({ user }) {
    if (user.role !== 'faculty') {
        throw httpError('Only faculty members can access this profile.', 403);
    }

    return {
        user: publicUser(user)
    };
}

// Get faculty directory
export async function facultyDirectory({ query }) {
    const search = query.search
        ? new RegExp(query.search, 'i')
        : null;

    const filter = {
        role: 'faculty',
        accountStatus: 'approved',
        isActive: true
    };

    if (query.department) {
        filter.department = query.department;
    }

    if (search) {
        filter.$or = [
            { name: search },
            { department: search },
            { coursesTaught: search },
            { expertise: search },
            { researchInterests: search }
        ];
    }

    const faculty = await User.find(filter);

    return {
        faculty: faculty.map(publicUser)
    };
}

// Update own faculty profile
export async function updateOwnFacultyProfile({ body, user }) {
    if (user.role !== 'faculty') {
        throw httpError('Only faculty members can update this profile.', 403);
    }

    const textFields = [
        'name',
        'department',
        'phone',
        'profilePicture',
        'designation',
        'personalWebpage'
    ];

    const arrayFields = [
        'academicQualifications',
        'trainingExperience',
        'teachingExperience',
        'researchInterests',
        'publications',
        'awardsAndScholarships',
        'previousEmployment',
        'expertise',
        'coursesTaught',
        'supportTopics'
    ];

    textFields.forEach((field) => {
        if (body[field] !== undefined) {
            user[field] = body[field];
        }
    });

    arrayFields.forEach((field) => {
        if (body[field] !== undefined) {
            if (!Array.isArray(body[field])) {
                throw httpError(`${field} must be an array.`, 400);
            }

            user[field] = body[field]
                .filter((item) => typeof item === 'string')
                .map((item) => item.trim())
                .filter(Boolean);
        }
    });

    if (body.availability !== undefined) {
        if (!Array.isArray(body.availability)) {
            throw httpError('Availability must be an array.', 400);
        }

        user.availability = body.availability.map((item) => {
            if (
                !item ||
                typeof item.day !== 'string' ||
                typeof item.start !== 'string' ||
                typeof item.end !== 'string'
            ) {
                throw httpError('Invalid availability entry.', 400);
            }

            return {
                day: item.day.trim(),
                start: item.start.trim(),
                end: item.end.trim()
            };
        });
    }

    await user.save();

    return {
        user: publicUser(user),
        message: 'Faculty profile updated successfully.'
    };
}

// Keep student and faculty profile updates separate
export async function updateProfile({ body, user }) {
    if (user.role === 'faculty') {
        return updateOwnFacultyProfile({ body, user });
    }

    if (user.role === 'student') {
        return updateOwnProfile({ body, user });
    }

    throw httpError('You are not allowed to update this profile.', 403);
}

// Existing route compatibility
export async function me({ user }) {
    if (user.role === 'faculty') {
        return getOwnFacultyProfile({ user });
    }

    return {
        user: publicUser(user)
    };
}
