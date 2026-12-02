# Bakery Inventory & Production ERP

Tracks stock from the central warehouse, through bakery workshops, to showrooms, for a bakery/sweets business. Its goal is accurate cost, waste and profit figures. Terms come from the Arabic PRD and are given as **English term** (Arabic).

## Places

**Main Warehouse** (المخزن الرئيسي):
The single, undivided central store that receives purchased raw materials and ready-to-sell goods. Its stock may never go negative.
_Avoid_: Store, depot, inventory location

**Workshop** (مشغل / مطبخ):
A production unit that draws materials from the **Main Warehouse** and turns them into products using a **Recipe**. The display label is configurable per customer.
_Avoid_: Kitchen (as a code term), factory, branch

**Showroom** (معرض / فرع):
A sales outlet that receives finished goods from **Workshops**. It bears its own spoilage and never transfers goods to another Showroom. The display label is configurable per customer.
_Avoid_: Branch (as a code term), shop, outlet

## Stock

**Item** (صنف):
Anything stocked: a raw material or a ready-to-sell good. It is tracked in one **Base Unit**.
_Avoid_: Product (unless finished), material, SKU

**Base Unit** (الوحدة الأساسية):
The single unit in which an **Item**'s quantity and cost are kept.

**Purchase Unit** (وحدة الشراء):
An alternative unit an **Item** can be bought in, with a fixed conversion factor to its **Base Unit**.

**Stock Movement** (حركة مخزنية):
One immutable record of quantity entering or leaving a place for an **Item**, at a business date, caused by a source document.
_Avoid_: Transaction (too generic), stock log

**Issue** (صرف / تخريج):
Moving stock out of the **Main Warehouse** to a **Workshop** or **Showroom**.
_Avoid_: Withdrawal, transfer-out

**WAC** (المتوسط المرجح للتكلفة):
The weighted average cost of an **Item** in the **Main Warehouse**. It is recomputed in date order whenever past **Purchase Invoices** change.
_Avoid_: Average price, moving average

**Bonus Quantity** (البونص):
Free quantity on a **Purchase Invoice** line. It lowers the unit cost: line total ÷ (paid qty + bonus qty) in **Base Units**.

**Purchase Invoice** (فاتورة شراء):
A supplier invoice in JOD that brings **Items** into the **Main Warehouse**. It has no separate tax or shipping, and its scanned original is archived.

**Stock Count** (جرد):
A physical count of an **Item**'s quantity at a place, compared with the system's theoretical balance.

**Reconciliation Entry** (قيد تسوية):
The automatic adjustment, made when a **Stock Count** is approved, that sets the counted quantity as the opening balance of the next period.

## Workshops

**Recipe** (وصفة / BOM):
The effective-dated list of raw **Items** and quantities consumed to produce one unit of a product. Intermediate preparations are expanded directly into raw **Items**.
_Avoid_: Formula, template

**Workshop Custody** (ذمة المشغل):
The quantity of each **Item** a **Workshop** is accountable for: what it was issued, minus what its **Recipes** consumed and its approved **Waste**. It may go temporarily negative, which raises an alert.
_Avoid_: Workshop stock, workshop balance (in code)

**Tare Weight** (وزن الصينية الفارغة):
The empty weight of a **Tray**, subtracted when output is recorded by gross weight: net = gross − count × tare.

**Waste** (تالف / هدر):
Material lost in a **Workshop**. Recorded **Waste** needs CFO approval. The **Waste Deviation** over a period is checked against the **Waste Threshold**.

**Waste Deviation** (نسبة الانحراف):
Shortage ÷ (opening balance + issued during period) for a **Workshop** **Item**.

**Waste Threshold** (نسبة الهدر الطبيعي):
The deviation accepted as normal loss (7% for the first customer, configurable). Above it, an alert is raised.

## Showrooms

**Tray** (صينية):
A reusable container that carries goods to a **Showroom**. **Tray Custody** tracks how many of each tray type are out and how many have been returned.

## Governance

**Back-Entry Window** (مهلة الإدخال الرجعي):
How far back an assistant may date a movement (24h for the first customer, configurable). Older dates become an **Approval Request**.

**Approval Request** (طلب موافقة):
A pending request (late entry, edit, delete, cancel, waste) that takes effect only when the CFO approves it.
_Avoid_: Ticket, task

**Locked Document** (مستند معتمد):
An approved document. It can no longer be changed directly, only through an **Approval Request**.

**Audit Log** (سجل التدقيق):
The permanent before/after record of every change and approval.

**Period Close** (إقفال الفترة):
Marks a period as final, so no **Stock Movement** may be posted or changed inside it.

## People

**CFO** (المدير المالي):
The top administrator and decision maker. Has all permissions, sees prices and profits, and approves **Approval Requests**.

**Assistant** (مساعد):
A restricted user (warehouse/issuing, or workshops/showrooms). Prices and profits are hidden from Assistants by default.

## Finance

**Profit Level 1** (المستوى 1):
Sales and profitability for each **Workshop**, and what each **Showroom** drew.

**Profit Level 2** (المستوى 2):
Consolidated net profit for the whole business, without counting any profit twice.

**Manual Cost** (التكلفة اليدوية):
A cost the CFO sets for a finished product. It fully replaces the **Recipe**-based cost in all profit calculations.

**Historical Sales Reference** (بيانات المبيعات التاريخية):
Sales figures from previous years, kept separate from current stock, used only for forecasts.
