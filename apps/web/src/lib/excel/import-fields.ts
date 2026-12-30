export type ImportField = {
  key: string;
  header: string;
  required?: boolean;
  example: string;
};

export const customerImportFields: ImportField[] = [
  { key: "name", header: "Name", required: true, example: "Sharma Traders" },
  { key: "phone", header: "Phone", example: "9876543210" },
  { key: "email", header: "Email", example: "accounts@example.com" },
  { key: "address", header: "Address", example: "12 Market Road" },
  { key: "openingBalance", header: "Opening balance", example: "0" },
];

export const productImportFields: ImportField[] = [
  { key: "name", header: "Name", required: true, example: "Example product" },
  { key: "unit", header: "Unit", required: true, example: "Piece" },
  { key: "mrp", header: "MRP", required: true, example: "120" },
  { key: "sellingPrice", header: "Selling price", required: true, example: "100" },
  { key: "minStockLevel", header: "Min stock level", example: "5" },
];
