import type { ApiRequestOptions } from "./api-client";

const mockPatients = [
  {
    patient_id: "mock-patient-1",
    registration_number: "AGH260426001",
    full_name: "Rahul Sharma",
    phone_number: "9876543210",
    date_of_birth: "1985-06-15",
    sex: "male",
    status: "active",
    addiction_type: "alcohol",
    registration_date: "2026-04-20",
    address_line1: "123 Main St, Samana",
  },
  {
    patient_id: "mock-patient-2",
    registration_number: "AGH260426002",
    full_name: "Priya Patel",
    phone_number: "9876543211",
    date_of_birth: "1992-03-22",
    sex: "female",
    status: "active",
    addiction_type: "drugs",
    registration_date: "2026-04-22",
    address_line1: "456 Oak Rd, Patiala",
  },
];

const mockAuthUser = {
  id: "mock-user-1",
  full_name: "Admin User",
  email: "admin@example.com",
  role: "admin",
};

export function getMockResponse(path: string, options: ApiRequestOptions): any | undefined {
  // Mock login and session
  if (path.includes("/api/v1/auth/login/") || path.includes("/api/v1/auth/session/")) {
    let role = "admin";
    if (typeof window !== "undefined") {
      role = localStorage.getItem("mock_user_role") || "admin";
    }
    
    if (path.includes("/api/v1/auth/login/") && options.body && typeof options.body === "object" && "email" in options.body) {
      const email = (options.body as any).email;
      if (email.includes("reception")) role = "reception";
      else if (email.includes("pharmacy")) role = "pharmacist";
      else role = "admin";
      
      if (typeof window !== "undefined") {
        localStorage.setItem("mock_user_role", role);
      }
    }
    
    return {
      expires_in: 3600,
      user: { ...mockAuthUser, role, email: role + "@example.com", full_name: role.toUpperCase() + " USER" },
    };
  }

  if (path.includes("/api/v1/auth/logout/")) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("mock_user_role");
    }
    return { logged_out: true };
  }

  // Dashboard Stats
  if (path.includes("/api/v1/receptionist/dashboard/")) {
    return {
      totalPatients: 152,
      todayVisits: 18,
      completedToday: 5,
    };
  }

  // Queue
  if (path.includes("/api/v1/receptionist/queue/")) {
    return {
      items: [
        {
          session_id: "session-1",
          patient_id: "mock-patient-1",
          patient_name: "Rahul Sharma",
          checked_in_at: new Date().toISOString(),
          checked_in_by_name: "Receptionist",
          status: "in_progress",
          current_stage: "reception",
          outstanding_debt: 0,
        },
        {
          session_id: "session-2",
          patient_id: "mock-patient-2",
          patient_name: "Priya Patel",
          checked_in_at: new Date().toISOString(),
          checked_in_by_name: "Receptionist",
          status: "in_progress",
          current_stage: "pharmacy",
          outstanding_debt: 150,
        },
      ],
      total: 2,
    };
  }

  // Patients list
  if (path.includes("/api/v1/receptionist/patients/")) {
    return {
      items: mockPatients,
      pagination: { page: 1, pageSize: 50, total: mockPatients.length },
    };
  }

  // Checkin history
  if (path.includes("/api/v1/receptionist/checkin-history/")) {
    return {
      items: [
        {
          id: "session-1",
          visit_uid: "V123",
          patient_id: "mock-patient-1",
          visit_date: new Date().toISOString().split("T")[0],
          visit_type: "follow_up",
          checkin_time: new Date().toISOString(),
          status: "in_progress",
          current_stage: "pharmacy",
          checked_in_by_name: "Reception",
          outstanding_debt_at_checkin: 0,
          verification_method: "fingerprint",
          verification_photo_available: false,
          patient: mockPatients[0],
        },
      ],
      pagination: { page: 1, pageSize: 50, total: 1 },
    };
  }

  // Single patient detail
  if (path.match(/\/api\/v1\/patients\/mock-patient-\d+\/$/)) {
    return { data: mockPatients.find(p => path.includes(p.patient_id)) || mockPatients[0] };
  }

  // Patient lookup
  if (path.includes("/api/v1/patients/lookup/")) {
    return {
      items: mockPatients.map(p => ({
        id: p.patient_id,
        registration_number: p.registration_number,
        full_name: p.full_name,
        phone: p.phone_number,
        date_of_birth: p.date_of_birth,
        status: p.status,
        aadhaar_last4: "1234",
        address: p.address_line1,
        sex: p.sex,
        next_followup_date: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
      })),
      total: mockPatients.length,
    };
  }

  // Patient visits
  if (path.match(/\/api\/v1\/patients\/mock-patient-\d+\/visits\//)) {
    return {
      items: [
        {
          id: "visit-1",
          visit_uid: "V100",
          visit_date: new Date().toISOString().split("T")[0],
          visit_type: "first_visit",
          checkin_time: new Date().toISOString(),
          status: "completed",
          current_stage: "completed",
          medicines_total: 2,
        }
      ]
    };
  }

  // Visit transition
  if (path.match(/\/api\/v1\/sessions\/[^\/]+\/transition\//)) {
    let next_stage = "completed";
    if (options.body && typeof options.body === "object" && "next_stage" in options.body) {
        next_stage = (options.body as any).next_stage;
    }
    return {
      session_id: "session-1",
      current_stage: next_stage,
      status: next_stage === "completed" ? "completed" : "in_progress",
    };
  }

  // Fallback
  return undefined;
}
