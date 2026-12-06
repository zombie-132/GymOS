import { useState, useEffect } from "react";

import {
  User,
  Mail,
  Phone,
  CalendarDays,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import api from "../../services/api";
import ChangePassword from "../../components/ChangePassword";

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatMoney = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const statusColors = {
  active: "bg-lime-400/10 text-lime-400",
  scheduled: "bg-blue-400/10 text-blue-400",
  expired: "bg-red-400/10 text-red-400",
  pending: "bg-orange-400/10 text-orange-400",
  cancelled: "bg-red-400/10 text-red-400",
  frozen: "bg-purple-400/10 text-purple-400",
};

function MemberProfile() {
  const [member, setMember] = useState(null);
  const [memberships, setMemberships] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        const [profileResponse, membershipResponse] =
          await Promise.all([

            api.get("/member-portal/dashboard", {
              signal: controller.signal,
            }),

            api.get("/member-portal/memberships", {
              signal: controller.signal,
            }),

          ]);

        if (controller.signal.aborted) return;

        setMember(profileResponse.data.data.member);
        setMemberships(membershipResponse.data.data);

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
          "Unable to load your profile."
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();

  }, []);

  if (loading) {
    return (
      <p className="text-neutral-500 text-center py-20">
        Loading profile...
      </p>
    );
  }

  if (error || !member) {
    return (
      <p role="alert" className="text-red-400 text-center py-20">
        {error || "Profile unavailable"}
      </p>
    );
  }

  const profileDetails = [
    {
      label: "Full Name",
      value: member.name,
      icon: User,
    },
    {
      label: "Email Address",
      value: member.email,
      icon: Mail,
    },
    {
      label: "Mobile Number",
      value: member.phone,
      icon: Phone,
    },
    {
      label: "Member Since",
      value: formatDate(member.joiningDate),
      icon: CalendarDays,
    },
    {
      label: "Member ID",
      value: member.memberId,
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-6">

      <div>

        <p className="text-lime-400 text-xs tracking-widest">
          YOUR ACCOUNT
        </p>

        <h1 className="text-3xl font-bold mt-2">
          My Profile
        </h1>

        <p className="text-neutral-400 text-sm mt-2">
          Your personal details and membership history.
        </p>

      </div>

      {/* Profile Header */}

      <div className="bg-neutral-900 border border-white/10
      rounded-2xl p-7 text-center">

        <div className="w-24 h-24 rounded-full
        bg-lime-400/10 text-lime-400
        flex items-center justify-center
        text-4xl font-black mx-auto">

          {member.name.charAt(0).toUpperCase()}

        </div>

        <h2 className="text-2xl font-bold mt-5">
          {member.name}
        </h2>

        <p className="text-neutral-500 text-sm mt-2">
          {member.memberId}
        </p>

        <div className="inline-flex items-center
        gap-2 bg-lime-400/10 text-lime-400
        px-4 py-2 rounded-full text-xs mt-4">

          <ShieldCheck size={16} />
          Portal Account Active

        </div>

      </div>

      {/* Personal Details */}

      <div className="bg-neutral-900 border
      border-white/10 rounded-2xl p-5">

        <h2 className="text-lg font-bold mb-5">
          Personal Information
        </h2>

        <div className="space-y-5">

          {profileDetails.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-4
                border-b border-white/5 pb-4"
              >

                <div className="bg-neutral-950
                rounded-lg p-3 shrink-0">

                  <Icon
                    size={20}
                    className="text-lime-400"
                  />

                </div>

                <div className="min-w-0">

                  <p className="text-neutral-500 text-xs">
                    {item.label}
                  </p>

                  <p className="font-medium text-sm
                  break-words mt-1">
                    {item.value || "Not provided"}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

        <p className="text-neutral-500 text-xs
        leading-relaxed mt-5">
          Contact the gym reception if you need to update
          your personal information.
        </p>

      </div>

      {/* Membership History */}

      <h2 className="text-xl font-bold">
        Membership History
      </h2>

      {memberships.length === 0 ? (

        <div className="bg-neutral-900 border
        border-white/10 rounded-xl p-8 text-center">

          <p className="text-neutral-500 text-sm">
            No membership history available.
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {memberships.map((membership) => {

            const status =
              membership.displayStatus || membership.status;

            return (
              <div
                key={membership._id}
                className="bg-neutral-900 border
                border-white/10 rounded-2xl p-5"
              >

                <div className="flex justify-between
                items-start gap-4">

                  <div>

                    <h3 className="font-bold">
                      {membership.planName}
                    </h3>

                    <p className="text-neutral-500
                    text-xs mt-2">
                      {membership.duration} Month(s)
                    </p>

                  </div>

                  <span className={`text-xs capitalize
                  px-3 py-1 rounded-full ${
                    statusColors[status] ||
                    "bg-neutral-800 text-neutral-400"
                  }`}>

                    {status}

                  </span>

                </div>

                <div className="grid grid-cols-2 gap-4
                bg-neutral-950 rounded-xl p-4 mt-5">

                  <div>

                    <p className="text-neutral-500 text-xs">
                      Start Date
                    </p>

                    <p className="text-sm font-medium mt-2">
                      {formatDate(membership.startDate)}
                    </p>

                  </div>

                  <div>

                    <p className="text-neutral-500 text-xs">
                      End Date
                    </p>

                    <p className="text-sm font-medium mt-2">
                      {formatDate(membership.endDate)}
                    </p>

                  </div>

                </div>

                <div className="flex justify-between
                items-center mt-5">

                  <p className="text-neutral-400 text-sm">
                    Membership Price
                  </p>

                  <p className="text-lime-400 font-bold">
                    {formatMoney(membership.finalPrice)}
                  </p>

                </div>

              </div>
            );
          })}

        </div>
      )}

      <ChangePassword />

    </div>
  );
}

export default MemberProfile;