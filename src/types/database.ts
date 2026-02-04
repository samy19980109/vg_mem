/**
 * Database type definitions
 */

export interface TableColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

export interface IndexInfo {
  seq: number;
  name: string;
  unique: number;
  origin: string;
  partial: number;
}

export interface TableNameRow {
  name: string;
}

export interface SchemaVersion {
  id?: number;
  version: number;
  applied_at: string;
}
