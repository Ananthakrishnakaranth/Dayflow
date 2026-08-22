"use client";

import { useCallback, useEffect, useState } from "react";
import { api, apiErrorMessage } from "./api";
import { useAuth } from "./auth-context";

interface TodayRecord {
  id: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
}

export function useTodayAttendance() {
  const { user } = useAuth();
  const [record, setRecord] = useState<TodayRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get("/attendance/today");
      setRecord(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function checkIn() {
    setError("");
    try {
      await api.post("/attendance/check-in");
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not check in."));
    }
  }

  async function checkOut() {
    setError("");
    try {
      await api.post("/attendance/check-out");
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not check out."));
    }
  }

  return {
    record,
    loading,
    error,
    isCheckedIn: Boolean(record?.checkIn && !record?.checkOut),
    checkIn,
    checkOut,
    refresh,
  };
}
