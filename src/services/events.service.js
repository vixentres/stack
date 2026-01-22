import MOCK_EVENTS from '../mock/events';

const getEvents = async () => {
  // Simulate API call
  return new Promise(resolve => {
    setTimeout(() => {
      const activeEvents = MOCK_EVENTS.filter(ev => ev.isActive);
      const formattedEvents = activeEvents.map(ev => ({
        id: ev.id,
        name: ev.name,
        image: ev.image_url || ev.image || "https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-4.0.3",
        date: ev.date, 
        time: ev.time,
        discount: ev.discount_tag || "TICKETS",
        mapsLink: ev.mapsLink,
        variations: ev.event_tiers ? ev.event_tiers.map(t => ({
            id: t.id,
            name: t.name,
            price: t.price,
            originalPrice: t.original_price,
            reservationPrice: t.reservation_price,
            allowReserve: t.allowReserve
        })) : [],
        price: ev.event_tiers?.[0]?.price || 0,
        originalPrice: ev.event_tiers?.[0]?.original_price || 0,
        reservationPrice: ev.event_tiers?.[0]?.reservation_price || 0,
        hasVariations: (ev.event_tiers?.length || 0) > 1
      }));
      resolve(formattedEvents);
    }, 200);
  });
};

const getAllEvents = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_EVENTS);
    }, 200);
  });
};

const createEvent = async (newEventData) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const newId = Date.now();
      const newEvent = {
        id: newId,
        isActive: false, 
        name: newEventData.name || "Nuevo Evento (Borrador)",
        image: newEventData.image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3",
        mapsLink: newEventData.mapsLink || "",
        date: newEventData.date || '', 
        time: newEventData.time || '21:00',
        discountTag: newEventData.discountTag || "NUEVO",
        variations: newEventData.variations || [
            { id: 'v1', name: "General", price: 0, originalPrice: 0, reservationPrice: 0, allowReserve: true }
        ],
        event_tiers: newEventData.variations || [
            { id: 'v1', name: "General", price: 0, original_price: 0, reservation_price: 0, allowReserve: true }
        ], // Keep both for now due to mock data structure inconsistency
        is_active: newEventData.isActive // Keep both for now
      };
      MOCK_EVENTS.push(newEvent);
      resolve(newEvent);
    }, 300);
  });
};

const updateEvent = async (eventId, updatedFields) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const index = MOCK_EVENTS.findIndex(ev => ev.id === eventId);
      if (index !== -1) {
        MOCK_EVENTS[index] = { ...MOCK_EVENTS[index], ...updatedFields };
        // Special handling for variations and isActive due to data structure inconsistencies
        if (updatedFields.variations) MOCK_EVENTS[index].event_tiers = updatedFields.variations;
        if (typeof updatedFields.isActive === 'boolean') MOCK_EVENTS[index].is_active = updatedFields.isActive;

        resolve(MOCK_EVENTS[index]);
      }
      resolve(null);
    }, 300);
  });
};

const deleteEvent = async (eventId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const index = MOCK_EVENTS.findIndex(ev => ev.id === eventId);
      if (index !== -1) {
        MOCK_EVENTS.splice(index, 1);
        resolve(true); // Indicate successful deletion
      } else {
        resolve(false); // Indicate event not found
      }
    }, 300);
  });
};

// --- Ticket Specific (for client homepage) ---
const getTicketsForUser = async (userId) => {
  // This would typically come from a 'tickets' service, but for mock, keep it here if related to events
  // For now, let's mock an empty array, as the client page already does this
  return new Promise(resolve => {
    setTimeout(() => {
      const mockTickets = []; // Placeholder, actual tickets would be dynamic
      resolve(mockTickets);
    }, 200);
  });
};

export const eventsService = {
  getEvents,
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getTicketsForUser,
};
