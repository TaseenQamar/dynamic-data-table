import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { RouterOutlet } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ColDef,
  GridApi,
  GridReadyEvent,
  ModuleRegistry,
  AllCommunityModule,
} from 'ag-grid-community';
import 'ag-grid-enterprise';

// Register community modules
ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    AgGridAngular,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatMenuModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('new-angular-20');
  private api!: GridApi;
  istimeSpan = false;
  rowData: any[] = []; // initialize empty, fill later
  private allRows: any[] = [];
  fromDate?: Date;
  toDate?: Date;
  selectedCostCategory: string = '';
  selectedCostCenter: string = '';

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 120,
    sortable: true,
    resizable: true,
    filter: true,
  };

  getRowClass = (params: any) => {
    return params.data?.isFiltered ? 'filtered-row' : '';
  };

  columnDefs: ColDef[] = [
    { headerName: 'Date', field: 'date', minWidth: 120 },
    { headerName: 'Voucher Type', field: 'voucherType', minWidth: 140 },
    { headerName: 'Voucher No.', field: 'voucherNo', minWidth: 140 },
    { headerName: 'Supplier', field: 'supplier', minWidth: 200 },
    { headerName: 'Ledger Name', field: 'ledgerName', minWidth: 180 },
    { headerName: 'Cost Category', field: 'costCategory', minWidth: 160 },
    { headerName: 'Cost Center', field: 'costCenter', minWidth: 140 },
    { 
      headerName: 'Net Amount', 
      field: 'netAmount', 
      minWidth: 120, 
      // type: 'rightAligned', 
      valueFormatter: (p) => this.formatMoney(p.value),
      headerComponent: 'customHeaderComponent'
    },
  ];

  // ✅ Dummy reference data
  private suppliers = [
    'Brookside Dairy Ltd',
    'Britam Assurance Company Limited',
    'Kenya Power & Lighting',
    'Jubilee Insurance Ltd',
    'Mombasa Cement Ltd',
    'Total Energies Kenya',
    'Safaricom PLC',
    'Equity Bank Ltd',
    'National Oil Corp',
    'Johnson & Johnson',
  ];

  private costCategories = [
    'Food & Canteen Expenses',
    'Office Supplies',
    'Travel & Transport',
    'Utilities',
    'Maintenance & Repairs',
    'Marketing & Advertising',
    'Professional Services',
    'Insurance',
    'Training & Development',
    'Communication'
  ];

  private costCenters = [
    'Location',
    'Nairobi',
    'Mombasa',
    'Kisumu',
    'Nakuru',
    'Eldoret',
    'Thika',
    'Malindi',
    'Kitale',
    'Garissa'
  ];

  constructor() {
    // generate 100 dummy rows like screenshot
    this.rowData = this.generateDummyRows(100);
  }

  onGridReady(e: GridReadyEvent) {
    this.api = e.api;
    fetch('data.json')
      .then((r) => r.json())
      .then((records: any[]) => {
        const voucherTypes = ['Bank Receipt', 'Bank Commission', 'Chq Payment', 'Opening Balance'];
        const mapped = records.slice(0, 200).map((r, idx) => {
          const rate = 129 + Math.random() * 2;
          const debit = Math.round((r.gold * 5000 + r.silver * 1200 + Math.random() * 20000) * 100) / 100;
          const credit = Math.round((r.bronze * 1200 + Math.random() * 15000) * 100) / 100;
          const dr = debit >= credit;
          const balanceAbs = Math.abs(debit - credit);
          const ccMap: Record<string, string> = {
            'United States': 'US', Australia: 'AU', China: 'CN', Japan: 'JP',
            France: 'FR', Netherlands: 'NL', Germany: 'DE', Russia: 'RU',
            'Great Britain': 'GB', Italy: 'IT', Spain: 'ES', Canada: 'CA',
            Poland: 'PL', Sweden: 'SE', Norway: 'NO', Belarus: 'BY',
            Jamaica: 'JM', Hungary: 'HU', Tunisia: 'TN', 'South Korea': 'KR',
            Ukraine: 'UA', Zimbabwe: 'ZW', Romania: 'RO', Finland: 'FI',
          };
          const currencyByCC: Record<string, { code: string; symbol: string }> = {
            US: { code: 'USD', symbol: '$' }, AU: { code: 'AUD', symbol: '$' }, CN: { code: 'CNY', symbol: '¥' }, JP: { code: 'JPY', symbol: '¥' },
            FR: { code: 'EUR', symbol: '€' }, NL: { code: 'EUR', symbol: '€' }, DE: { code: 'EUR', symbol: '€' }, GB: { code: 'GBP', symbol: '£' },
            IT: { code: 'EUR', symbol: '€' }, ES: { code: 'EUR', symbol: '€' }, CA: { code: 'CAD', symbol: '$' }, PL: { code: 'PLN', symbol: 'zł' },
            SE: { code: 'SEK', symbol: 'kr' }, NO: { code: 'NOK', symbol: 'kr' }, BY: { code: 'BYN', symbol: 'Br' }, JM: { code: 'JMD', symbol: '$' },
            HU: { code: 'HUF', symbol: 'Ft' }, TN: { code: 'TND', symbol: 'د.ت' }, KR: { code: 'KRW', symbol: '₩' }, UA: { code: 'UAH', symbol: '₴' },
            RU: { code: 'RUB', symbol: '₽' }, ZW: { code: 'ZWL', symbol: '$' }, RO: { code: 'RON', symbol: 'lei' }, FI: { code: 'EUR', symbol: '€' },
          };
          const cc = ccMap[r.country] ?? 'US';
          const cur = currencyByCC[cc] ?? { code: 'USD', symbol: '$' };
          return {
            date: r.date,
            voucherType: voucherTypes[idx % voucherTypes.length],
            voucherNo: `BC-${30000 + idx}`,
            currency: `${cur.code} ${cur.symbol}`,
            countryCode: cc,
            currencyCode: cur.code,
            currencySymbol: cur.symbol,
            rate: Number(rate.toFixed(2)),
            fcDebit: debit / rate,
            fcCredit: credit / rate,
            fcBalance: balanceAbs / rate,
            debit,
            credit,
            balance: balanceAbs,
            drcr: dr ? 'DR' : 'CR',
          } as any;
        });
        this.rowData = mapped;
        this.allRows = mapped;
        this.api.setGridOption('rowData', this.rowData);
      })
      .catch(() => {
        // Fallback to local dummy rows in ledger schema
        this.rowData = this.generateDummyRows(100);
        this.allRows = this.rowData.slice();
        this.api.setGridOption('rowData', this.rowData);
      });
  }

  onQuickFilter(ev: Event) {
    const value = (ev.target as HTMLInputElement).value ?? '';
    this.api.setGridOption('quickFilterText', value);
  }

  async onLedgerFilter(ev: Event) {
    if (!this.api) return;
    const value = (ev.target as HTMLInputElement).value?.trim() ?? '';
    const filter = await this.api.getColumnFilterInstance('ledgerName');
    if (!filter) return;
    if (value) {
      filter.setModel({ type: 'contains', filter: value } as any);
    } else {
      filter.setModel(null);
    }
    this.api.onFilterChanged();
  }

  reloadData() {
    // Re-run grid ready logic to fetch and map data
    if (this.api) {
      const event = { api: this.api } as unknown as GridReadyEvent;
      this.onGridReady(event);
    }
  }

  printGrid() {
    window.print();
  }

  exportCsv() {
    if (!this.api) return;
    this.api.exportDataAsCsv({
      fileName: 'ledger.csv',
      columnKeys: this.columnDefs.map((c) => c.field!).filter(Boolean),
    });
  }

  clearFilters() {
    this.clearDateFilter();
    if (this.api) {
      this.api.setGridOption('quickFilterText', '');
    }
    this.selectedCostCategory = '';
    this.selectedCostCenter = '';
    this.clearRowHighlighting();
  }

  private clearRowHighlighting() {
    if (!this.api) return;
    
    // Clear all row highlighting
    this.api.forEachNode((node) => {
      if (node.data) {
        node.setData({ ...node.data, isFiltered: false });
      }
    });

    // Refresh the grid to apply the styling
    this.api.refreshCells({ force: true });
  }

  private formatMoney(v: number | undefined) {
    if (v == null) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(v);
  }

  private generateDummyRows(total: number) {
    const rows: any[] = [];
    const voucherTypes = ['Purchase', 'Payment', 'Receipt', 'Journal', 'Debit Note', 'Credit Note'];
    for (let i = 1; i <= total; i++) {
      const netAmount = Math.round((Math.random() * 50000 + 1000) * 100) / 100;
      const supplier = this.suppliers[i % this.suppliers.length];
      const costCategory = this.costCategories[i % this.costCategories.length];
      const costCenter = this.costCenters[i % this.costCenters.length];
      
      rows.push({
        date: this.randomRecentDate(),
        voucherType: voucherTypes[i % voucherTypes.length],
        voucherNo: this.generateVoucherNo(voucherTypes[i % voucherTypes.length], i),
        supplier: supplier,
        ledgerName: costCategory,
        costCategory: costCategory,
        costCenter: costCenter,
        netAmount: netAmount,
      });
    }
    return rows;
  }

  private generateVoucherNo(voucherType: string, index: number): string {
    const prefixes: Record<string, string> = {
      'Purchase': 'PUR',
      'Payment': 'PAY',
      'Receipt': 'REC',
      'Journal': 'JRN',
      'Debit Note': 'DN',
      'Credit Note': 'CN'
    };
    const prefix = prefixes[voucherType] || 'VCH';
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    return `${prefix}-${month}${year}-${index}`;
  }

  private randomRecentDate() {
    const now = Date.now();
    const days = Math.floor(Math.random() * 30); // last month
    return new Date(now - days * 86400000).toISOString().slice(0, 10);
  }

  onFromDateChange(d?: Date | null) {
    this.fromDate = d ?? undefined;
  }

  onToDateChange(d?: Date | null) {
    this.toDate = d ?? undefined;
  }

  applyDateFilter() {
    const from = this.fromDate ? this.stripTime(this.fromDate) : undefined;
    const to = this.toDate ? this.stripTime(this.toDate) : undefined;
    if (!from && !to) {
      this.rowData = this.allRows.slice();
      this.api.setGridOption('rowData', this.rowData);
      return;
    }
    const filtered = this.allRows.filter((r) => {
      const d = this.parseUnknownDate(r.date);
      if (!d) return false;
      const t = this.stripTime(d).getTime();
      if (from && t < from.getTime()) return false;
      if (to && t > to.getTime()) return false;
      return true;
    });
    this.rowData = filtered;
    this.api.setGridOption('rowData', this.rowData);
  }

  clearDateFilter() {
    this.fromDate = undefined;
    this.toDate = undefined;
    this.rowData = this.allRows.slice();
    this.api.setGridOption('rowData', this.rowData);
  }

  private parseUnknownDate(v: string): Date | undefined {
    if (!v) return undefined;
    if (v.includes('/')) {
      // dd/MM/yyyy
      const [dd, mm, yyyy] = v.split('/').map((p) => parseInt(p, 10));
      if (!isNaN(dd) && !isNaN(mm) && !isNaN(yyyy)) {
        return new Date(yyyy, mm - 1, dd);
      }
    }
    // try ISO yyyy-MM-dd
    const d = new Date(v);
    return isNaN(d.getTime()) ? undefined : d;
  }

  private stripTime(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private renderAuthorCell(name: string, email?: string) {
    if (!name) return '';
    const initials = name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
    const safeEmail = email ?? '';
    const imgId = Math.floor(Math.random() * 70) + 1;
    const avatarUrl = `https://i.pravatar.cc/72?img=${imgId}`;
    return `
      <div class="cell-author">
        <div class="avatar"><img class="avatar-img" src="${avatarUrl}" alt="${initials}"/></div>
        <div class="meta">
          <div class="name">${name}</div>
          <div class="sub">${safeEmail}</div>
        </div>
      </div>
    `;
  }

  private renderFunctionCell(role: string, team?: string) {
    return `
      <div class="cell-function">
        <div class="role">${role ?? ''}</div>
        <div class="sub">${team ?? ''}</div>
      </div>
    `;
  }

  private renderStatusBadge(status: string) {
    const s = (status || '').toUpperCase();
    const clazz = s === 'ONLINE' ? 'badge-online' : 'badge-offline';
    return `<span class="status-badge ${clazz}">${s}</span>`;
  }

  private renderCountryCell(code?: string) {
    if (!code) return '';
    const flag = this.countryCodeToEmoji(code);
    return `<span class="flag-chip"><span class="flag">${flag}</span><span class="flag-code">${code}</span></span>`;
  }

  private countryCodeToEmoji(cc: string) {
    const code = (cc || '').toUpperCase();
    if (code.length !== 2) return '';
    const offset = 127397;
    return String.fromCodePoint(code.charCodeAt(0) + offset) + String.fromCodePoint(code.charCodeAt(1) + offset);
  }

  private renderControlsCell() {
    return `
      <div class="controls-cell">
        <button class="ctrl-btn neutral" title="Download">⬇️</button>
        <button class="ctrl-btn neutral" title="Stats">📊</button>
        <button class="ctrl-btn danger" title="Remove">🗑️</button>
      </div>
    `;
  }

  private renderCurrencyCell(data: any) {
    if (!data) return '';
    const flag = this.countryCodeToEmoji(data.countryCode ?? 'US');
    const code = (data.currencyCode ?? 'USD').toUpperCase();
    const sym = data.currencySymbol ?? '$';
    return `<span class="flag-chip"><span class="flag">${flag}</span><span class="flag-code">${code} ${sym}</span></span>`;
  }

  // Cost Category dropdown methods
  selectCostCategory(costCategory: string) {
    this.selectedCostCategory = costCategory;
    this.applyCostCategoryFilter();
    this.highlightFilteredRows();
  }

  private applyCostCategoryFilter() {
    if (!this.api) return;
    
    if (this.selectedCostCategory === 'All' || !this.selectedCostCategory) {
      // Clear cost category filter
      this.api.setFilterModel(null);
    } else {
      // Apply cost category filter
      this.api.setFilterModel({
        costCategory: {
          type: 'contains',
          filter: this.selectedCostCategory
        }
      });
    }
  }

  // Cost Center dropdown methods
  selectCostCenter(costCenter: string) {
    this.selectedCostCenter = costCenter;
    this.applyCostCenterFilter();
    this.highlightFilteredRows();
  }

  private applyCostCenterFilter() {
    if (!this.api) return;
    
    if (this.selectedCostCenter === 'All' || !this.selectedCostCenter) {
      // Clear cost center filter
      this.api.setFilterModel(null);
    } else {
      // Apply cost center filter
      this.api.setFilterModel({
        costCenter: {
          type: 'contains',
          filter: this.selectedCostCenter
        }
      });
    }
  }

  // Custom header component for sync and export buttons
  customHeaderComponent = {
    template: `
      <div class="custom-header">
        <span class="header-title">Net Amount</span>
        <div class="header-actions">
          <button class="header-btn sync-btn" (click)="onSyncClick()" title="Sync">
            <img src="assets/sync.png" alt="sync" width="16" height="16"/>
          </button>
          <button class="header-btn export-btn" (click)="onExportClick()" title="Export">
            <img src="assets/download (2).png" alt="export" width="16" height="16"/>
          </button>
        </div>
      </div>
    `,
    methods: {
      onSyncClick: () => {
        this.reloadData();
      },
      onExportClick: () => {
        this.exportCsv();
      }
    }
  };

  // Highlight filtered rows
  private highlightFilteredRows() {
    if (!this.api) return;
    
    // Clear all row classes first
    this.api.forEachNode((node) => {
      if (node.data) {
        node.setData({ ...node.data, isFiltered: false });
      }
    });

    // Get filtered rows and highlight them
    this.api.forEachNodeAfterFilter((node) => {
      if (node.data) {
        node.setData({ ...node.data, isFiltered: true });
      }
    });

    // Refresh the grid to apply the styling
    this.api.refreshCells({ force: true });
  }
}
