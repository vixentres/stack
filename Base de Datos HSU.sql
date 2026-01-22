-- ==========================================
-- SCRIPT DE SEGURIDAD DEFINITIVO HSU EVENTS
-- ==========================================

-- 1. Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- 2. Limpieza TOTAL de políticas previas (Evita conflictos)
-- Políticas antiguas
DROP POLICY IF EXISTS "Lectura Pública de Perfiles" ON profiles;
DROP POLICY IF EXISTS "Creación de Perfil" ON profiles;
DROP POLICY IF EXISTS "Edición Propia o Admin" ON profiles;
DROP POLICY IF EXISTS "Ver perfiles (autenticados)" ON profiles;
DROP POLICY IF EXISTS "Permitir registro" ON profiles;
DROP POLICY IF EXISTS "Editar propio perfil" ON profiles;
DROP POLICY IF EXISTS "Eventos Públicos" ON events;
DROP POLICY IF EXISTS "Admin Gestiona Eventos" ON events;
DROP POLICY IF EXISTS "Categorias Públicas" ON event_tiers;
DROP POLICY IF EXISTS "Admin Gestiona Categorias" ON event_tiers;
DROP POLICY IF EXISTS "Config Pública" ON app_settings;
DROP POLICY IF EXISTS "Admin Gestiona Config" ON app_settings;
DROP POLICY IF EXISTS "Clientes crean ordenes" ON orders;
DROP POLICY IF EXISTS "Usuarios ven sus ordenes" ON orders;
DROP POLICY IF EXISTS "Clientes crean tickets" ON tickets;
DROP POLICY IF EXISTS "Users can view own tickets" ON tickets;
DROP POLICY IF EXISTS "Admin gestiona inventario" ON inventory;

-- Políticas NUEVAS (Limpieza preventiva para re-ejecución)
DROP POLICY IF EXISTS "Public Read Profiles" ON profiles;
DROP POLICY IF EXISTS "Public Insert Profiles" ON profiles;
DROP POLICY IF EXISTS "Owner Update Profiles" ON profiles;
DROP POLICY IF EXISTS "Public Read Events" ON events;
DROP POLICY IF EXISTS "Admin Write Events" ON events;
DROP POLICY IF EXISTS "Public Read Tiers" ON event_tiers;
DROP POLICY IF EXISTS "Admin Write Tiers" ON event_tiers;
DROP POLICY IF EXISTS "Public Read Settings" ON app_settings;
DROP POLICY IF EXISTS "Admin Write Settings" ON app_settings;
DROP POLICY IF EXISTS "Admin Full Inventory" ON inventory;
DROP POLICY IF EXISTS "Client Create Orders" ON orders;
DROP POLICY IF EXISTS "Client View Own Orders" ON orders;
DROP POLICY IF EXISTS "Admin Manage Orders" ON orders;
DROP POLICY IF EXISTS "Client Create Tickets" ON tickets;
DROP POLICY IF EXISTS "Client View Own Tickets" ON tickets;
DROP POLICY IF EXISTS "Admin Manage Tickets" ON tickets;

-- ==========================================
-- 3. POLÍTICAS DE PERFILES (Base del Sistema)
-- ==========================================

-- Todos pueden leer perfiles (Vital para el Login y validación de PIN)
CREATE POLICY "Public Read Profiles" ON profiles FOR SELECT USING (true);

-- Cualquiera puede registrarse (Insertar su propio perfil)
CREATE POLICY "Public Insert Profiles" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Solo el dueño puede editar sus datos. Admin se maneja por BD directa.
CREATE POLICY "Owner Update Profiles" ON profiles FOR UPDATE USING (auth.uid() = id);

-- ==========================================
-- 4. POLÍTICAS DE ADMIN (Configuración)
-- ==========================================

-- EVENTOS: Públicos para ver, Admin para editar
CREATE POLICY "Public Read Events" ON events FOR SELECT USING (true);
CREATE POLICY "Admin Write Events" ON events FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- PRECIOS (TIERS): Públicos para ver, Admin para editar
CREATE POLICY "Public Read Tiers" ON event_tiers FOR SELECT USING (true);
CREATE POLICY "Admin Write Tiers" ON event_tiers FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- CONFIGURACIÓN GLOBAL: Pública para ver (Login), Admin para editar
CREATE POLICY "Public Read Settings" ON app_settings FOR SELECT USING (true);
CREATE POLICY "Admin Write Settings" ON app_settings FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- INVENTARIO: Solo Admin ve y edita
CREATE POLICY "Admin Full Inventory" ON inventory FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- ==========================================
-- 5. POLÍTICAS DE CLIENTE (Flujo de Compra)
-- ==========================================

-- ORDENES (La Compra):
-- Cliente: Crea y ve las suyas
CREATE POLICY "Client Create Orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Client View Own Orders" ON orders FOR SELECT USING (auth.uid() = user_id);
-- Admin: Ve y edita todas (Aprobar/Rechazar)
CREATE POLICY "Admin Manage Orders" ON orders FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- TICKETS (El Producto):
-- Cliente: Crea (al comprar) y ve los suyos
CREATE POLICY "Client Create Tickets" ON tickets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Client View Own Tickets" ON tickets FOR SELECT USING (auth.uid() = user_id);
-- Admin: Gestiona todos (Para asignar links)
CREATE POLICY "Admin Manage Tickets" ON tickets FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);