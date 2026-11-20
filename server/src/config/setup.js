import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../db/index.js";
dotenv.config({ path: ".env" });

import { COURSE_OPTIONS, ALL_YEAR_OPTIONS } from "../utils/academicData.js";
import { EVENT_LEVELS } from "../models/Events.js";
import { ALLOWED_FILE_MIME_TYPES } from "../models/schemas/StoredFile.schema.js";

await connectDB();
const client = mongoose.connection.getClient();

async function ensureCollectionWithValidator(db, collectionName, validator) {
  const collections = await db
    .listCollections({ name: collectionName })
    .toArray();

  if (collections.length === 0) {
    console.log(`Creating collection: "${collectionName}" with validator...`);
    await db.createCollection(collectionName, {
      validator,
      validationLevel: "strict",
      validationAction: "error",
    });
  } else {
    console.log(`Updating validator for collection: "${collectionName}"...`);
    await db.command({
      collMod: collectionName,
      validator,
      validationLevel: "strict",
      validationAction: "error",
    });
  }
}

try {
  const db = mongoose.connection.db;

  // ==========================================
  // 1. Users Collection
  // Model: server/src/models/User.model.js
  // ==========================================
  await ensureCollectionWithValidator(db, "users", {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "username", "email", "password"],
      properties: {
        _id: { bsonType: "objectId" },

        username: {
          bsonType: "string",
          minLength: 3,
          maxLength: 20,
          pattern: "^[a-zA-Z0-9_]+$",
          description:
            "Username must be 3-20 alphanumeric or underscore characters",
        },

        email: {
          bsonType: "string",
          // pattern: "^[a-zA-Z0-9._%+-]+@gndec\\.ac\\.in$",
          description: "Must be a valid college email ending with @gndec.ac.in",
        },

        password: {
          bsonType: "string",
          minLength: 8,
          description: "Hashed password must be at least 8 characters",
        },

        role: {
          bsonType: "string",
          enum: ["student", "teacher", "admin", "manager"],
          description: "User role in the system",
        },

        status: {
          bsonType: "string",
          enum: ["active", "pending", "inactive"],
          description: "Account status (active or inactive)",
        },

        is_email_verified: {
          bsonType: "bool",
          description: "Email verification flag",
        },

        is_provisional: {
          bsonType: "bool",
          description: "Provisional account status flag",
        },

        created_by: {
          bsonType: ["objectId", "null"],
          description: "User who created this account",
        },

        provisional_expires_at: {
          bsonType: ["date", "null"],
          description: "Expiration timestamp for provisional account",
        },

        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        __v: { bsonType: "int" },
      },
      additionalProperties: true,
    },
  });

  // ==========================================
  // Reusable Sub-Schema: Stored File Schema (Cloudinary)
  // Model: server/src/models/schemas/StoredFile.schema.js
  // ==========================================
  const storedFileBsonSchema = {
    bsonType: "object",
    required: [
      "url",
      "public_id",
      "resource_type",
      "format",
      "mime_type",
      "size",
      "file_hash",
    ],
    properties: {
      url: {
        bsonType: "string",
        description: "Cloudinary secure public URL",
      },
      public_id: {
        bsonType: "string",
        description: "Cloudinary public identifier",
      },
      resource_type: {
        bsonType: "string",
        enum: ["image", "raw"],
        description: "Cloudinary resource type ('image' or 'raw')",
      },
      format: {
        bsonType: "string",
        description: "File extension/format (e.g. webp, jpg, png, pdf)",
      },
      original_name: {
        bsonType: ["string", "null"],
        description: "Original filename uploaded by client",
      },
      mime_type: {
        bsonType: "string",
        enum: ALLOWED_FILE_MIME_TYPES,
        description: "Strict allowed MIME types",
      },
      size: {
        bsonType: ["int", "long", "double"],
        minimum: 1,
        description: "File size in bytes",
      },
      file_hash: {
        bsonType: "string",
        description: "SHA-256 hash for deduplication",
      },
      uploaded_at: {
        bsonType: "date",
        description: "Upload timestamp",
      },
    },
    additionalProperties: false,
  };

  // ==========================================
  // 2. Athlete Profiles Collection
  // Model: server/src/models/AthleteProfile.model.js
  // ==========================================
  await ensureCollectionWithValidator(db, "athleteprofiles", {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "_id",
        "user_id",
        "athlete_photo",
        "date_of_birth",
        "full_name",
        "father_name",
        "gender",
        "course",
        "branch",
        "year",
        "phone",
      ],
      properties: {
        _id: { bsonType: "objectId" },

        user_id: {
          bsonType: "objectId",
          description: "Reference to the User document",
        },

        athlete_photo: storedFileBsonSchema,

        full_name: {
          bsonType: ["string", "null"],
          minLength: 3,
          maxLength: 50,
          description: "Full name between 3 and 50 characters",
        },

        father_name: {
          bsonType: ["string", "null"],
          minLength: 3,
          maxLength: 50,
          description: "Father's name between 3 and 50 characters",
        },

        date_of_birth: {
          bsonType: "date",
          description: "Date of birth of the athlete",
        },

        gender: {
          bsonType: ["string", "null"],
          enum: ["Male", "Female", null],
          description: "Gender of the athlete",
        },

        course: {
          bsonType: ["string", "null"],
          enum: [...COURSE_OPTIONS, null],
          description: "Academic program (e.g. B.Tech, M.Tech, etc.)",
        },

        branch: {
          bsonType: ["string", "null"],
          description: "Department or branch within course",
        },

        crn: {
          bsonType: ["string", "null"],
          description: "College Roll Number",
        },

        urn: {
          bsonType: ["string", "null"],
          description: "University Roll Number",
        },

        year: {
          bsonType: ["string", "null"],
          enum: [...ALL_YEAR_OPTIONS, null],
          description: "Academic year",
        },

        phone: {
          bsonType: ["string", "null"],
          pattern: "^[6-9][0-9]{9}$",
          description: "10-digit Indian phone number starting with 6-9",
        },

        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 3. Registered Students Collection
  // Model: server/src/models/RegisteredStudents.model.js
  // ==========================================
  await ensureCollectionWithValidator(db, "registeredstudents", {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "_id",
        "user_id",
        "event_id",
        "registration_type",
        "status",
        "position",
        "certificate_serial_number",
      ],
      properties: {
        _id: { bsonType: "objectId" },

        user_id: {
          bsonType: "objectId",
          description: "Reference to User who registered",
        },

        event_id: {
          bsonType: "objectId",
          description: "Reference to Event",
        },

        registration_type: {
          bsonType: "object",
          required: ["type"],
          properties: {
            type: {
              bsonType: "string",
              enum: ["individual", "team-captain", "team-member"],
              description: "Registration role classification",
            },
            captain_id: {
              bsonType: ["objectId", "null"],
              description: "Reference to captain User for team-member registrations",
            },
          },
          additionalProperties: false,
        },

        status: {
          bsonType: "string",
          enum: ["not-marked", "present", "absent"],
          description: "Attendance / presence status",
        },

        position: {
          bsonType: ["int"],
          enum: [0, 1, 2, 3],
          description: "Podium position: 0 (participation), 1 (1st), 2 (2nd), 3 (3rd)",
        },

        certificate_serial_number: {
          bsonType: ["int"],
          description: "Unique issued certificate serial number",
        },

        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 4. Events Collection
  // Model: server/src/models/Events.js
  // ==========================================
  await ensureCollectionWithValidator(db, "events", {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "_id",
        "event_name",
        "event_type",
        "event_level",
        "event_date",
        "event_time",
        "venue",
        "category",
        "status",
      ],
      properties: {
        _id: { bsonType: "objectId" },

        event_name: {
          bsonType: "string",
          minLength: 3,
          maxLength: 100,
          description: "Event title between 3 and 100 characters",
        },

        description: {
          bsonType: ["string", "null"],
          maxLength: 500,
          description: "Event description up to 500 characters",
        },

        event_type: {
          bsonType: "object",
          required: ["type"],
          properties: {
            type: {
              bsonType: "string",
              enum: ["individual", "team"],
              description: "Classification ('individual' or 'team')",
            },
            max_teams: {
              bsonType: "int",
              minimum: 2,
              description: "Maximum teams allowed for team events",
            },
            max_members: {
              bsonType: "int",
              minimum: 2,
              description: "Maximum members per team for team events",
            },
            max_participants: {
              bsonType: ["int", "null"],
              minimum: 1,
              description: "Optional participant cap for individual events",
            },
          },
          additionalProperties: false,
          description: "Event classification and capacity configuration",
        },

        event_level: {
          bsonType: "string",
          enum: EVENT_LEVELS,
          description: "Official GNDEC event level",
        },

        event_date: {
          bsonType: "date",
          description: "Date of the event",
        },

        event_time: {
          bsonType: "string",
          pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$",
          description: "24-hour time format HH:mm (e.g. 09:30, 16:00)",
        },

        venue: {
          bsonType: "string",
          minLength: 3,
          maxLength: 200,
          description: "Venue location between 3 and 200 characters",
        },

        category: {
          bsonType: "string",
          enum: ["Male", "Female", "Both"],
          description: "Eligible category for the event",
        },

        announcement: {
          bsonType: ["string", "null"],
          description: "AI-generated event announcement",
        },

        announcement_generated_at: {
          bsonType: ["date", "null"],
          description: "Timestamp when the announcement was generated",
        },

        status: {
          bsonType: "string",
          enum: ["active", "inactive"],
          description: "Event status (active or inactive)",
        },

        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 5. Events Config Collection
  // Model: server/src/models/EventsConfig.js
  // ==========================================
  await ensureCollectionWithValidator(db, "eventsconfigs", {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "_id",
        "event_id",
        "lastAssignedSerialNumber",
        "freeSerialNumbers",
      ],
      properties: {
        _id: { bsonType: "objectId" },

        event_id: {
          bsonType: "objectId",
          description: "Reference to the Event",
        },

        lastAssignedSerialNumber: {
          bsonType: ["int"],
          minimum: 0,
          description: "Highest sequential serial number assigned so far",
        },

        freeSerialNumbers: {
          bsonType: "array",
          items: {
            bsonType: ["int"],
          },
          description: "Recycled/available serial numbers from de-registrations",
        },

        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 6. Otps Collection
  // Model: server/src/models/Otp.model.js
  // ==========================================
  await ensureCollectionWithValidator(db, "otps", {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "email", "otp", "otp_type", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },

        email: {
          bsonType: "string",
          description: "Recipient email address",
        },

        otp: {
          bsonType: "string",
          description: "OTP verification code string",
        },

        otp_type: {
          bsonType: "string",
          enum: ["registration", "forgotPassword", "emailUpdate"],
          description: "Type/purpose of the generated OTP",
        },

        attempts: {
          bsonType: ["int", "long", "double"],
          minimum: 0,
          description: "Number of verification attempts made",
        },

        createdAt: {
          bsonType: "date",
          description: "Creation timestamp for TTL expiration",
        },

        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 6. Sessions Collection
  // Model: server/src/models/Session.model.js
  // ==========================================
  await ensureCollectionWithValidator(db, "sessions", {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "userId", "createdAt"],
      properties: {
        _id: { bsonType: "objectId" },
        userId: {
          bsonType: "objectId",
          description: "Reference to the authenticated User",
        },
        status: {
          bsonType: "string",
          enum: ["logged_in", "logged_out", "expired"],
          description: "Session status state",
        },
        createdAt: {
          bsonType: "date",
          description: "Creation timestamp for session",
        },
        expiresAt: {
          bsonType: "date",
          description: "Expiration timestamp when session becomes inactive",
        },
        __v: { bsonType: "int" },
      },
      additionalProperties: false,
    },
  });

  // ==========================================
  // 7. Indexes Setup
  // ==========================================
  console.log("Setting up MongoDB indexes...");

  // Users indexes
  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("users").createIndex({ email: 1 }, { unique: true });

  // AthleteProfiles indexes
  await db
    .collection("athleteprofiles")
    .createIndex({ user_id: 1 }, { unique: true });

  // RegisteredStudents indexes
  // 1. A student cannot register for the same event multiple times
  await db
    .collection("registeredstudents")
    .createIndex({ user_id: 1, event_id: 1 }, { unique: true });
  // 2. Querying event rosters & participants
  await db.collection("registeredstudents").createIndex({ event_id: 1 });
  // 3. Fast lookup of team members under a captain
  await db
    .collection("registeredstudents")
    .createIndex({ "registration_type.captain_id": 1 });
  // 4. Unique certificate serial number when allocated (sparse: true allows non-certificate/pending states)
  await db
    .collection("registeredstudents")
    .createIndex({ certificate_serial_number: 1 }, { unique: true, sparse: true });

  // EventsConfig indexes
  // One counter/config document per event
  await db
    .collection("eventsconfigs")
    .createIndex({ event_id: 1 }, { unique: true });

  // Otps indexes & TTL
  await db.collection("otps").createIndex({ email: 1 });
  await db
    .collection("otps")
    .createIndex({ createdAt: 1 }, { expireAfterSeconds: 5 * 60 }); // 5 minutes TTL

  // Sessions indexes (standard compound index for fast active session lookups & expiration sweeps)
  await db.collection("sessions").createIndex({ userId: 1, status: 1 });
  await db.collection("sessions").createIndex({ expiresAt: 1 });
  await db.collection("sessions").createIndex({ createdAt: 1 });

  console.log("✅ MongoDB setup and validators updated successfully!");
} catch (error) {
  console.error("❌ Error setting up MongoDB:", error);
} finally {
  await client.close();
}
