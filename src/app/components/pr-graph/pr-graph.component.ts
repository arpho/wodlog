import { Component, Input, OnInit, ElementRef, ViewChild, AfterViewInit, OnDestroy, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { PrModel } from 'src/app/models/Pr';
import { Chart, registerables } from 'chart.js';
import { DialogService } from 'src/app/services/dialog/dialog.service';

Chart.register(...registerables);

@Component({
  selector: 'app-pr-graph',
  templateUrl: './pr-graph.component.html',
  styleUrls: ['./pr-graph.component.scss'],
  standalone: true,
  imports: []
})
export class PrGraphComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('prChartCanvas', { static: false }) prChartCanvas!: ElementRef<HTMLCanvasElement>;
  
  @Input({required:true}) prList: PrModel[] = [];
  @Input({required:true}) unity: string = ' Kg ';
  @Output() editedPrList = new EventEmitter<PrModel[]>();

  chart: Chart | null = null;

  constructor(private dialogService: DialogService) { }

  ngOnInit() {
    console.log("pr list", this.prList);
    console.log("unity", this.unity);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['prList'] && !changes['prList'].firstChange) {
      this.initChart();
    }
  }

  ngAfterViewInit() {
    this.initChart();
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  async editPrDialog(pr: PrModel, title: string): Promise<void> {
    const isKg = this.unity.includes('Kg');
    const dateValue = new Date(pr.date).toISOString().split('T')[0];

    const data = await this.dialogService.form({
      title,
      tone: 'primary',
      icon: 'trophy-outline',
      confirmText: 'Salva',
      cancelText: 'Annulla',
      fields: isKg
        ? [
            {
              name: 'prestazione',
              label: 'Massimale (Kg)',
              type: 'number',
              placeholder: 'Es. 100',
              value: Number(pr.prestazione),
              required: true,
              min: 0,
              step: '0.5',
            },
            {
              name: 'data',
              label: 'Data',
              type: 'date',
              value: dateValue,
              required: true,
            },
            {
              name: 'note',
              label: 'Note',
              type: 'text',
              placeholder: 'Note opzionali...',
              value: pr.note || '',
            },
          ]
        : [
            {
              name: 'minuti',
              label: 'Minuti',
              type: 'number',
              placeholder: '0',
              value: Math.floor(Number(pr.prestazione) / 60),
              required: true,
              half: true,
              min: 0,
            },
            {
              name: 'secondi',
              label: 'Secondi',
              type: 'number',
              placeholder: '00',
              value: Number(pr.prestazione) % 60,
              required: true,
              half: true,
              min: 0,
              max: 59,
            },
            {
              name: 'data',
              label: 'Data',
              type: 'date',
              value: dateValue,
              required: true,
            },
            {
              name: 'note',
              label: 'Note',
              type: 'text',
              placeholder: 'Note opzionali...',
              value: pr.note || '',
            },
          ],
    });

    if (!data) return;

    if (isKg) {
      pr.prestazione = Number(data['prestazione']);
      pr.unity = ' Kg ';
    } else {
      pr.prestazione = Number(data['minuti'] || 0) * 60 + Number(data['secondi'] || 0);
      pr.unity = ' sec ';
    }
    pr.note = data['note'] ?? '';
    pr.date = new Date(data['data']).getTime();
    if (!this.prList.includes(pr)) {
      this.prList = [...this.prList, pr];
    } else {
      this.prList = [...this.prList];
    }
    this.editedPrList.emit(this.prList);
    this.initChart();
  }

  initChart() {
    if (!this.prChartCanvas) return;
    
    const canvas = this.prChartCanvas.nativeElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const sortedPrs = [...this.prList].sort((a, b) => a.date - b.date);
    
    const labels = sortedPrs.map(pr => {
      const dateStr = new Date(pr.date).toLocaleDateString();
      if (this.unity !== ' Kg ') {
        const mins = Math.floor(Number(pr.prestazione) / 60);
        const secs = Number(pr.prestazione) % 60;
        return `${dateStr} ${mins} min ${secs} sec`;
      }
      return dateStr;
    });

    const datasetData = sortedPrs.map(pr => pr.prestazione as number);

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'PR',
          data: datasetData,
          fill: false,
          borderColor: '#3880ff', 
          backgroundColor: 'rgba(56, 128, 255, 0.1)',
          tension: 0.4,
          borderWidth: 2,
          pointBackgroundColor: '#3880ff',
          pointBorderColor: '#ffffff',
          pointHoverRadius: 6,
          pointHitRadius: 15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: async (event: any, elements: any[]) => {
          if (elements.length > 0) {
            const index = elements[0].index;
            const pr = sortedPrs[index];
            if (pr) {
              await this.editPrDialog(pr, 'Modifica PR');
            }
          }
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              color: '#ffffff'
            }
          },
          tooltip: {
            callbacks: {
              label: (context: any) => {
                let labelText = (context.dataset.label || 'PR') + ' 🎯 ';
                if (context.parsed.y !== null) {
                  labelText += context.parsed.y + (this.unity === ' sec ' ? ' sec' : ' Kg');
                }
                const index = context.dataIndex;
                const pr = sortedPrs[index];
                const note = pr?.note;
                
                if (note && note.trim() !== '') {
                  return [labelText, `📝 Note: ${note}`];
                } else {
                  return [labelText, `📝 Note: nessuna nota`];
                }
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: 'rgba(255, 255, 255, 0.7)'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          },
          y: {
            ticks: {
              color: 'rgba(255, 255, 255, 0.7)'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        }
      }
    });
  }
}
