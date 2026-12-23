export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarInitials: string;
  memberSince: string;
  rating: number;
  city: string;
}

export interface RideService {
  id: string;
  from: string;
  to: string;
  date: string;
  departureTime: string;
  departureMinutes: number; // minutes from midnight for sorting/filtering
  timeSlot: "morning" | "afternoon" | "evening";
  arrivalTime: string;
  duration: string;
  distance: string;
  providerName: string;
  providerInitials: string;
  providerAvatarColor: string;
  providerRating: number;
  providerReviews: number;
  providerCompletedRides: number;
  providerMemberSince: string;
  vehicleName: string;
  vehicleType: "SUV" | "Sedan" | "Hatchback" | "Compact SUV" | "MPV";
  vehicleNumberMasked: string;
  ac: boolean;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  maxDetourMinutes: number;
  pickupPoints: string[];
  amenities: string[];
}

export interface BookingRecord {
  id: string;
  serviceId?: string;
  from: string;
  to: string;
  date: string;
  departureTime: string;
  providerName: string;
  vehicleInfo: string;
  passengers: number;
  pickupPoint?: string;
  fare: number;
  status: "Confirmed" | "Completed" | "Pending" | "Cancelled";
  isDemo?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "success" | "info" | "warning" | "danger";
  unread: boolean;
}

export interface MonthlyActivityPoint {
  month: string;
  rides: number;
  spending: number;
}

export interface SearchCriteria {
  from: string;
  to: string;
  date: string;
  timeSlot: "all" | "morning" | "afternoon" | "evening";
  passengers: number;
}

export const MOCK_USER: UserProfile = {
  name: "Akash Raj Dubey",
  email: "akash.dubey@srcp.in",
  phone: "+91 98765 43210",
  role: "Verified Commuter",
  avatarInitials: "AD",
  memberSince: "March 2024",
  rating: 4.9,
  city: "Chandigarh",
};

export const LOCATION_SUGGESTIONS: string[] = [
  "Chandigarh",
  "Delhi",
  "Rajpura",
  "Mohali",
  "Amritsar",
  "Patiala",
  "Ludhiana",
  "Shimla",
  "Ambala",
  "Gurugram",
];

export const INITIAL_SERVICES: RideService[] = [
  {
    id: "srv-1",
    from: "Chandigarh",
    to: "Delhi",
    date: "2026-12-20",
    departureTime: "08:00 AM",
    departureMinutes: 8 * 60,
    timeSlot: "morning",
    arrivalTime: "12:15 PM",
    duration: "4h 15m",
    distance: "245 km",
    providerName: "Rahul Sharma",
    providerInitials: "RS",
    providerAvatarColor: "#2563eb",
    providerRating: 4.9,
    providerReviews: 128,
    providerCompletedRides: 142,
    providerMemberSince: "January 2023",
    vehicleName: "Hyundai Creta",
    vehicleType: "SUV",
    vehicleNumberMasked: "PB-65-XX-4821",
    ac: true,
    totalSeats: 4,
    bookedSeats: 2,
    availableSeats: 2,
    pricePerSeat: 650,
    maxDetourMinutes: 5,
    pickupPoints: [
      "ISBT Sector 17, Chandigarh",
      "Tribune Chowk, Chandigarh",
      "Zirakpur Bus Stand",
    ],
    amenities: ["Air Conditioned", "Verified ID", "Luggage Space", "Music Friendly"],
  },
  {
    id: "srv-2",
    from: "Chandigarh",
    to: "Delhi",
    date: "2026-12-20",
    departureTime: "10:30 AM",
    departureMinutes: 10 * 60 + 30,
    timeSlot: "morning",
    arrivalTime: "03:00 PM",
    duration: "4h 30m",
    distance: "248 km",
    providerName: "Aman Verma",
    providerInitials: "AV",
    providerAvatarColor: "#0ea5e9",
    providerRating: 4.7,
    providerReviews: 84,
    providerCompletedRides: 89,
    providerMemberSince: "August 2023",
    vehicleName: "Maruti Swift",
    vehicleType: "Hatchback",
    vehicleNumberMasked: "CH-01-XX-3319",
    ac: true,
    totalSeats: 4,
    bookedSeats: 1,
    availableSeats: 3,
    pricePerSeat: 550,
    maxDetourMinutes: 10,
    pickupPoints: [
      "Sector 43 ISBT, Chandigarh",
      "Hallomajra Light Point",
      "Zirakpur Flyover",
    ],
    amenities: ["Air Conditioned", "Instant Confirmation", "USB Charging"],
  },
  {
    id: "srv-3",
    from: "Rajpura",
    to: "Chandigarh",
    date: "2026-12-20",
    departureTime: "09:00 AM",
    departureMinutes: 9 * 60,
    timeSlot: "morning",
    arrivalTime: "09:55 AM",
    duration: "55m",
    distance: "42 km",
    providerName: "Rohit Singh",
    providerInitials: "RS",
    providerAvatarColor: "#0d9488",
    providerRating: 4.8,
    providerReviews: 102,
    providerCompletedRides: 116,
    providerMemberSince: "May 2023",
    vehicleName: "Honda City",
    vehicleType: "Sedan",
    vehicleNumberMasked: "PB-11-XX-9034",
    ac: true,
    totalSeats: 4,
    bookedSeats: 2,
    availableSeats: 2,
    pricePerSeat: 250,
    maxDetourMinutes: 0,
    pickupPoints: [
      "Rajpura Bypass Chowk",
      "Chitkara University Main Gate",
      "Banur Toll Plaza",
    ],
    amenities: ["Air Conditioned", "Punctual Commuter", "No Smoking"],
  },
  {
    id: "srv-4",
    from: "Mohali",
    to: "Amritsar",
    date: "2026-12-20",
    departureTime: "07:30 AM",
    departureMinutes: 7 * 60 + 30,
    timeSlot: "morning",
    arrivalTime: "11:10 AM",
    duration: "3h 40m",
    distance: "228 km",
    providerName: "Karan Mehta",
    providerInitials: "KM",
    providerAvatarColor: "#7c3aed",
    providerRating: 4.9,
    providerReviews: 186,
    providerCompletedRides: 204,
    providerMemberSince: "November 2022",
    vehicleName: "Kia Seltos",
    vehicleType: "SUV",
    vehicleNumberMasked: "PB-65-XX-7112",
    ac: true,
    totalSeats: 4,
    bookedSeats: 1,
    availableSeats: 3,
    pricePerSeat: 500,
    maxDetourMinutes: 5,
    pickupPoints: [
      "Phase 3B2 Market, Mohali",
      "Kharar Bus Stand",
      "Kurali Bypass",
    ],
    amenities: ["Air Conditioned", "Extra Legroom", "Verified ID", "Bottled Water"],
  },
  {
    id: "srv-5",
    from: "Chandigarh",
    to: "Delhi",
    date: "2026-12-20",
    departureTime: "02:00 PM",
    departureMinutes: 14 * 60,
    timeSlot: "afternoon",
    arrivalTime: "06:20 PM",
    duration: "4h 20m",
    distance: "245 km",
    providerName: "Arjun Kapoor",
    providerInitials: "AK",
    providerAvatarColor: "#475569",
    providerRating: 4.6,
    providerReviews: 53,
    providerCompletedRides: 64,
    providerMemberSince: "February 2024",
    vehicleName: "Tata Nexon",
    vehicleType: "Compact SUV",
    vehicleNumberMasked: "CH-01-XX-8840",
    ac: false,
    totalSeats: 4,
    bookedSeats: 4,
    availableSeats: 0,
    pricePerSeat: 600,
    maxDetourMinutes: 15,
    pickupPoints: [
      "Elante Mall Gate 2, Chandigarh",
      "Zirakpur Main Chowk",
    ],
    amenities: ["Verified ID", "Luggage Space"],
  },
  {
    id: "srv-6",
    from: "Delhi",
    to: "Chandigarh",
    date: "2026-12-20",
    departureTime: "05:30 PM",
    departureMinutes: 17 * 60 + 30,
    timeSlot: "evening",
    arrivalTime: "09:45 PM",
    duration: "4h 15m",
    distance: "246 km",
    providerName: "Sneha Kulkarni",
    providerInitials: "SK",
    providerAvatarColor: "#db2777",
    providerRating: 4.9,
    providerReviews: 162,
    providerCompletedRides: 178,
    providerMemberSince: "July 2022",
    vehicleName: "Toyota Innova Crysta",
    vehicleType: "MPV",
    vehicleNumberMasked: "DL-04-XX-5510",
    ac: true,
    totalSeats: 6,
    bookedSeats: 2,
    availableSeats: 4,
    pricePerSeat: 720,
    maxDetourMinutes: 5,
    pickupPoints: [
      "Kashmere Gate ISBT, Delhi",
      "Majnu Ka Tilla",
      "Karnal Bypass",
    ],
    amenities: ["Air Conditioned", "Spacious Cabin", "Verified ID", "Female Friendly"],
  },
];

export const INITIAL_UPCOMING_BOOKINGS: BookingRecord[] = [
  {
    id: "BK-2026-401",
    serviceId: "srv-1",
    from: "Chandigarh",
    to: "Delhi",
    date: "20 Dec 2026",
    departureTime: "08:00 AM",
    providerName: "Rahul Sharma",
    vehicleInfo: "Hyundai Creta · PB-65-XX-4821",
    passengers: 1,
    pickupPoint: "ISBT Sector 17, Chandigarh",
    fare: 650,
    status: "Confirmed",
  },
  {
    id: "BK-2026-402",
    serviceId: "srv-3",
    from: "Rajpura",
    to: "Chandigarh",
    date: "22 Dec 2026",
    departureTime: "09:00 AM",
    providerName: "Rohit Singh",
    vehicleInfo: "Honda City · PB-11-XX-9034",
    passengers: 1,
    pickupPoint: "Rajpura Bypass Chowk",
    fare: 250,
    status: "Confirmed",
  },
  {
    id: "BK-2026-403",
    serviceId: "srv-4",
    from: "Mohali",
    to: "Amritsar",
    date: "25 Dec 2026",
    departureTime: "07:30 AM",
    providerName: "Karan Mehta",
    vehicleInfo: "Kia Seltos · PB-65-XX-7112",
    passengers: 1,
    pickupPoint: "Phase 3B2 Market, Mohali",
    fare: 500,
    status: "Pending",
  },
];

export const INITIAL_BOOKING_HISTORY: BookingRecord[] = [
  {
    id: "BK-2026-398",
    serviceId: "srv-1",
    from: "Chandigarh",
    to: "Delhi",
    date: "14 Dec 2026",
    departureTime: "08:00 AM",
    providerName: "Rahul Sharma",
    vehicleInfo: "Hyundai Creta",
    passengers: 1,
    fare: 650,
    status: "Completed",
  },
  {
    id: "BK-2026-397",
    serviceId: "srv-3",
    from: "Rajpura",
    to: "Chandigarh",
    date: "10 Dec 2026",
    departureTime: "09:00 AM",
    providerName: "Rohit Singh",
    vehicleInfo: "Honda City",
    passengers: 1,
    fare: 250,
    status: "Completed",
  },
  {
    id: "BK-2026-396",
    from: "Mohali",
    to: "Patiala",
    date: "06 Dec 2026",
    departureTime: "04:00 PM",
    providerName: "Vikram Gill",
    vehicleInfo: "Maruti Dzire",
    passengers: 1,
    fare: 300,
    status: "Cancelled",
  },
  {
    id: "BK-2026-395",
    serviceId: "srv-6",
    from: "Delhi",
    to: "Chandigarh",
    date: "02 Dec 2026",
    departureTime: "05:30 PM",
    providerName: "Sneha Kulkarni",
    vehicleInfo: "Toyota Innova Crysta",
    passengers: 1,
    fare: 720,
    status: "Pending",
  },
  {
    id: "BK-2026-394",
    serviceId: "srv-4",
    from: "Mohali",
    to: "Amritsar",
    date: "27 Nov 2026",
    departureTime: "07:30 AM",
    providerName: "Karan Mehta",
    vehicleInfo: "Kia Seltos",
    passengers: 1,
    fare: 500,
    status: "Completed",
  },
];

export const MONTHLY_ANALYTICS_DATA: MonthlyActivityPoint[] = [
  { month: "Jul", rides: 2, spending: 480 },
  { month: "Aug", rides: 3, spending: 690 },
  { month: "Sep", rides: 4, spending: 820 },
  { month: "Oct", rides: 3, spending: 640 },
  { month: "Nov", rides: 5, spending: 970 },
  { month: "Dec", rides: 4, spending: 900 },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "noti-1",
    title: "Your booking has been confirmed.",
    message: "Chandigarh → Delhi with Rahul Sharma on 20 Dec at 08:00 AM (BK-2026-401).",
    time: "15 mins ago",
    type: "success",
    unread: true,
  },
  {
    id: "noti-2",
    title: "Your upcoming ride is approaching.",
    message: "Arrive at ISBT Sector 17, Chandigarh 10 minutes before departure.",
    time: "2 hours ago",
    type: "info",
    unread: true,
  },
  {
    id: "noti-3",
    title: "Payment successful.",
    message: "₹650 paid cleanly for booking BK-2026-401. Receipt saved to history.",
    time: "Yesterday",
    type: "success",
    unread: false,
  },
  {
    id: "noti-4",
    title: "Your ride has been cancelled.",
    message: "Booking BK-2026-396 (Mohali → Patiala) was cancelled with full refund.",
    time: "12 days ago",
    type: "danger",
    unread: false,
  },
];

export const DEFAULT_SEARCH_CRITERIA: SearchCriteria = {
  from: "",
  to: "",
  date: "2026-12-20",
  timeSlot: "all",
  passengers: 1,
};

export const PLATFORM_FEE = 25;
