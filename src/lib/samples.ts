import type { PayrollPresetId } from "./presets";
import type { ServiceType, TaxYear } from "./ficaEngine";

export interface SampleDataset {
  id: string;
  label: string;
  preset: PayrollPresetId;
  serviceType: ServiceType;
  taxYear: TaxYear;
  csv: string;
}

export const SAMPLE_BEAUTY_SALON_SQUARE: SampleDataset = {
  id: "beauty_square_2026",
  label: "Sample: Beauty Salon (Square Payroll, 2026)",
  preset: "square",
  serviceType: "beauty",
  taxYear: 2026,
  csv: `Team Member,Pay Date,Regular Hours,Overtime Hours,Regular Pay,Cash Tips,Credit Card Tips,Job Title
Elena Rostova,2026-01-15,80,0,540.00,180.00,620.00,Senior Stylist
Elena Rostova,2026-01-31,80,4,580.00,210.00,710.00,Senior Stylist
Elena Rostova,2026-02-15,76,0,513.00,150.00,590.00,Senior Stylist
Elena Rostova,2026-02-28,80,0,540.00,190.00,640.00,Senior Stylist
Marcus Vance,2026-01-15,80,0,720.00,120.00,480.00,Master Barber
Marcus Vance,2026-01-31,80,0,720.00,140.00,510.00,Master Barber
Marcus Vance,2026-02-15,80,0,720.00,115.00,460.00,Master Barber
Marcus Vance,2026-02-28,80,0,720.00,160.00,520.00,Master Barber
Chloe Lin,2026-01-15,72,0,468.00,95.00,410.00,Nail Technician
Chloe Lin,2026-01-31,74,0,481.00,110.00,445.00,Nail Technician
Chloe Lin,2026-02-15,70,0,525.00,105.00,430.00,Nail Technician
Chloe Lin,2026-02-28,72,0,540.00,130.00,490.00,Nail Technician`,
};

export const SAMPLE_RESTAURANT_ADP_CAP: SampleDataset = {
  id: "restaurant_adp_cap_2026",
  label: "Sample: Restaurant with High-Earner Crossing $184,500 Cap (ADP RUN, 2026)",
  preset: "adp",
  serviceType: "food_bev",
  taxYear: 2026,
  csv: `Employee Name,Payroll Check Date,Reg Hours,O/T Hours,Reg Earnings,Cash Tips,CC Tips,Other YTD Wages
Julian Mercer (Sommelier),2026-01-31,160,10,6400.00,1200.00,10400.00,0
Julian Mercer (Sommelier),2026-02-28,160,5,6200.00,1100.00,9800.00,0
Julian Mercer (Sommelier),2026-03-31,168,12,6800.00,1350.00,11200.00,0
Julian Mercer (Sommelier),2026-04-30,160,8,6400.00,1150.00,10100.00,0
Julian Mercer (Sommelier),2026-05-31,168,10,6700.00,1400.00,11800.00,0
Julian Mercer (Sommelier),2026-06-30,160,10,6500.00,1250.00,10900.00,0
Julian Mercer (Sommelier),2026-07-31,168,15,7000.00,1500.00,12400.00,0
Julian Mercer (Sommelier),2026-08-31,168,10,6700.00,1300.00,11500.00,0
Julian Mercer (Sommelier),2026-09-30,160,8,6400.00,1200.00,10600.00,0
Julian Mercer (Sommelier),2026-10-31,168,12,6800.00,1450.00,12100.00,0
Julian Mercer (Sommelier),2026-11-30,160,10,6500.00,1600.00,13200.00,0
Julian Mercer (Sommelier),2026-12-31,168,14,6900.00,1800.00,14500.00,0
Sofia Alvarez (Server),2026-01-31,150,0,480.00,350.00,2400.00,0
Sofia Alvarez (Server),2026-02-28,145,0,464.00,310.00,2250.00,0
Sofia Alvarez (Server),2026-03-31,160,0,920.00,400.00,2800.00,0
Sofia Alvarez (Server),2026-04-30,152,0,880.00,380.00,2650.00,0`,
};
