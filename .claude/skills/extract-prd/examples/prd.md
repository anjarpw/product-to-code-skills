# Inventory management: product requirements

## Problem
The company keeps stock in several warehouses and tracks it in spreadsheets. Counts drift, nobody knows who moved what, and stock is often promised to customers when it is not there.

## Users
- **Warehouse staff** record stock coming in, going out and moving between warehouses, only at the warehouses they are assigned to.
- **Inventory managers** maintain the product list (SKUs) and the warehouses, and correct stock after a physical count.
- **Auditors** read stock levels and history, and change nothing.

Employees already sign in to other company tools with single sign-on, and this system must use it too.

## Features
1. Managers create and edit SKUs: a unique code, a name and a unit of measure. A SKU can be deactivated; an inactive SKU cannot be received, issued or transferred.
2. Managers create and edit warehouse locations.
3. **Stock in:** staff record a receipt of a quantity of a SKU at a location, with a reference such as a delivery note number.
4. **Stock out:** staff record an issue of a quantity of a SKU from a location. Stock can never go below zero.
5. **Transfer:** staff move a quantity of a SKU from one location to another. Either both sides happen or neither does.
6. **Adjustment:** after a physical count, a manager records the counted quantity with a reason, and the system records the difference.
7. Everyone can see the quantity on hand per SKU per location, and the history of movements with who made each one and when.

Every movement is permanent: mistakes are corrected with a new movement, never by editing or deleting an old one.

## Quality
- About 20 locations and 50,000 SKUs.
- Staff record movements on handheld devices over warehouse Wi-Fi, which drops often.
- Looking up stock should be quick.

## Out of scope
Purchasing, sales orders, stock valuation and costing, lot and serial numbers, label printing.
