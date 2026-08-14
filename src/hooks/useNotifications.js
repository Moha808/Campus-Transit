import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export const useNotifications = (currentUser, userData) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!currentUser || !userData) return;

    const unsubs = [];
    const updateNotifs = (key, data) => {
      setNotifications(prev => {
        const filtered = prev.filter(n => n.source !== key);
        return [...filtered, ...data].sort((a, b) => b.timestamp - a.timestamp);
      });
    };

    if (userData.role === 'driver') {
      // 1. Unpaid Dues
      const qDues = query(collection(db, 'dues'), where('driver_id', '==', currentUser.uid), where('status', '==', 'assigned'));
      unsubs.push(onSnapshot(qDues, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `due-${doc.id}`,
            source: 'dues',
            title: 'Unpaid Tax/Due',
            message: `You have an unpaid ${doc.data().tax_type?.replace('_', ' ')} of ₦${doc.data().amount}`,
            timestamp: doc.data().createdAt?.toMillis() || Date.now(),
            link: '/driver/dues',
            type: 'warning'
          });
        });
        updateNotifs('dues', notifs);
      }));

      // 2. Pending Tasks
      const qTasks = query(collection(db, 'tasks'), where('driver_id', '==', currentUser.uid), where('status', '==', 'assigned'));
      unsubs.push(onSnapshot(qTasks, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `task-${doc.id}`,
            source: 'tasks',
            title: 'New Task Assigned',
            message: doc.data().title,
            timestamp: doc.data().createdAt?.toMillis() || Date.now(),
            link: '/driver/tasks',
            type: 'info'
          });
        });
        updateNotifs('tasks', notifs);
      }));

      // 3. Pending Trips
      const qTrips = query(collection(db, 'bookings'), where('status', '==', 'pending'));
      unsubs.push(onSnapshot(qTrips, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `trip-${doc.id}`,
            source: 'trips',
            title: 'New Trip Request',
            message: `From ${doc.data().pickup_point} to ${doc.data().destination}`,
            timestamp: doc.data().booking_date?.toMillis() || Date.now(),
            link: '/driver/trips',
            type: 'success'
          });
        });
        updateNotifs('trips', notifs);
      }));
    }

    if (userData.role === 'student') {
      // Accepted Trips
      const qTrips = query(collection(db, 'bookings'), where('student_id', '==', currentUser.uid), where('status', '==', 'accepted'));
      unsubs.push(onSnapshot(qTrips, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `trip-${doc.id}`,
            source: 'trips',
            title: 'Ride Accepted',
            message: `${doc.data().driver_name} is on their way!`,
            timestamp: doc.data().booking_date?.toMillis() || Date.now(),
            link: '/student/trips',
            type: 'success'
          });
        });
        updateNotifs('trips', notifs);
      }));
    }

    if (userData.role === 'officer' || userData.role === 'admin') {
      // 1. Pending Vehicles
      const qVehicles = query(collection(db, 'vehicles'), where('status', '==', 'pending'));
      unsubs.push(onSnapshot(qVehicles, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `vehicle-${doc.id}`,
            source: 'vehicles',
            title: 'Pending Registration',
            message: `Vehicle ${doc.data().plate_number} needs approval.`,
            timestamp: doc.data().createdAt?.toMillis() || Date.now(),
            link: userData.role === 'officer' ? '/officer/approvals' : '/admin/vehicles',
            type: 'warning'
          });
        });
        updateNotifs('vehicles', notifs);
      }));

      // 2. Open Complaints
      const qComplaints = query(collection(db, 'complaints'), where('status', '==', 'open'));
      unsubs.push(onSnapshot(qComplaints, (snap) => {
        const notifs = [];
        snap.forEach(doc => {
          notifs.push({
            id: `complaint-${doc.id}`,
            source: 'complaints',
            title: 'Open Complaint',
            message: `From ${doc.data().student_name}`,
            timestamp: doc.data().createdAt?.toMillis() || Date.now(),
            link: userData.role === 'officer' ? '/officer/reports' : '/admin/users',
            type: 'danger'
          });
        });
        updateNotifs('complaints', notifs);
      }));
    }

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [currentUser, userData]);

  return notifications;
};
