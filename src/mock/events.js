const MOCK_EVENTS = [
  {
    id: 1,
    name: "HSU: United We Stand 2025",
    image_url: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-4.0.3",
    image: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    mapsLink: "https://goo.gl/maps/example1",
    date: "2025-11-20",
    time: "20:00",
    discount_tag: "EARLY BIRD",
    discountTag: "EARLY BIRD",
    is_active: true,
    isActive: true,
    event_tiers: [
      { id: 1, name: "General Access", price: 45000, original_price: 55000, reservation_price: 15000, allowReserve: true },
      { id: 2, name: "VIP", price: 90000, original_price: 100000, reservation_price: 30000, allowReserve: true }
    ],
    variations: [
      { id: 'v1', name: "General Access", price: 45000, originalPrice: 55000, reservationPrice: 15000, allowReserve: true }
    ]
  },
  {
    id: 2,
    name: "Wonderland: The Beginning",
    image_url: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?ixlib=rb-4.0.3",
    image: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    mapsLink: "https://goo.gl/maps/example2",
    date: "2025-12-15",
    time: "18:00",
    discount_tag: "PRE-SALE",
    discountTag: "PRE-SALE",
    is_active: true,
    isActive: true,
    event_tiers: [
      { id: 3, name: "General Fase 1", price: 35000, original_price: 40000, reservation_price: 10000, allowReserve: true },
      { id: 4, name: "General Fase 2", price: 45000, original_price: 50000, reservation_price: 15000, allowReserve: true },
      { id: 5, name: "VIP Experience", price: 90000, original_price: 120000, reservation_price: 30000, allowReserve: true }
    ],
    variations: [
      { id: 'v1', name: "General Fase 1", price: 35000, originalPrice: 40000, reservationPrice: 10000, allowReserve: true },
      { id: 'v2', name: "General Fase 2", price: 45000, originalPrice: 50000, reservationPrice: 15000, allowReserve: true },
      { id: 'v3', name: "VIP Experience", price: 90000, originalPrice: 120000, reservationPrice: 30000, allowReserve: true }
    ]
  }
];

export default MOCK_EVENTS;