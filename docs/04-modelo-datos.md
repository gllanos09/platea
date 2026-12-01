# 04 · Modelo de datos (E-R)

## Diagrama E-R
```mermaid
erDiagram
  USER ||--o{ EVENT : organiza
  USER ||--o{ ORDER : compra
  USER ||--o{ SEAT : "reserva (held_by)"
  EVENT ||--|{ ZONE : tiene
  EVENT ||--|{ SEAT : tiene
  ZONE ||--|{ SEAT : agrupa
  EVENT ||--o{ ORDER : recibe
  ORDER ||--|{ TICKET : genera
  SEAT ||--o| TICKET : "se emite en"

  USER {
    uuid id PK
    string name
    string email UK
    string passwordHash
    enum role "ADMIN|ORGANIZER|BUYER"
    datetime createdAt
  }
  EVENT {
    uuid id PK
    uuid organizerId FK
    string title
    string slug UK
    text description
    string imageUrl
    string venueName
    enum venueTemplate "THEATER|AUDITORIUM"
    datetime startsAt
    enum status "DRAFT|PUBLISHED"
  }
  ZONE {
    uuid id PK
    uuid eventId FK
    string name
    decimal price
    string color
  }
  SEAT {
    uuid id PK
    uuid eventId FK
    uuid zoneId FK
    string row
    int number
    float x
    float y
    float z
    enum status "AVAILABLE|HELD|SOLD"
    uuid heldById FK
    datetime heldUntil
  }
  ORDER {
    uuid id PK
    uuid userId FK
    uuid eventId FK
    decimal total
    enum status "PENDING|PAID|EXPIRED"
    datetime expiresAt
    string cardLast4
    datetime paidAt
  }
  TICKET {
    uuid id PK
    uuid orderId FK
    uuid seatId FK "UK"
    string code UK
    datetime checkedInAt
  }
```

Restricciones clave:
- `SEAT (eventId, row, number)` único.
- `TICKET.seatId` único → **una butaca no puede tener dos entradas**, ni siquiera por un bug.
- Las coordenadas `x, y, z` de cada butaca se generan desde la plantilla de sala al crear el evento; la vista 3D usa esos valores como posición de cámara.

## ¿Por qué SQL (PostgreSQL) y no NoSQL?
1. **Transacciones ACID**: pagar implica, en una sola operación, pasar butacas a SOLD, crear tickets y marcar la orden como PAID. Si algo falla, todo se revierte. Es el núcleo del negocio.
2. **Concurrencia**: el `UPDATE ... WHERE status = 'AVAILABLE'` atómico y las restricciones `UNIQUE` evitan doble venta a nivel de base de datos, no solo en el código.
3. **Datos muy relacionados**: usuarios ↔ eventos ↔ zonas ↔ butacas ↔ órdenes ↔ tickets. Las consultas del panel (ventas por zona, recaudación) son JOINs y agregaciones naturales en SQL.
4. **Esquema estable**: la estructura de una entrada no cambia de un evento a otro; no necesitamos la flexibilidad de documentos de MongoDB.

MongoDB sería mejor si guardáramos datos muy variables (por ejemplo, reseñas libres o logs), pero aquí la integridad pesa más que la flexibilidad.

## Reserva temporal (lógica de concurrencia)
```sql
UPDATE "Seat"
SET status = 'HELD', "heldById" = $user, "heldUntil" = now() + interval '5 minutes'
WHERE id = ANY($seatIds) AND "eventId" = $event
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND "heldUntil" < now()));
```
Si el número de filas actualizadas es menor que las butacas pedidas → se revierte la transacción y se responde **409 Conflict**. Las reservas vencidas se liberan solas (la condición `heldUntil < now()`) y un job cada 30 s las limpia.
