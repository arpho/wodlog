import { Component, ChangeDetectionStrategy, Input, signal, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { ActivityModel } from 'src/app/models/activityModel';
import { ActivityService } from 'src/app/services/activity/activity.service';
import { PrTableComponent } from "../../prTable/pr-table/pr-table.component";

@Component({
  selector: 'app-activities-list',
  templateUrl: './activities-list.component.html',
  styleUrls: ['./activities-list.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PrTableComponent]
})
export class ActivitiesListComponent implements OnChanges, OnDestroy {
  @Input({required:true}) userKey: string = "";
  activities = signal<{data:ActivityModel[],total:number}>({data:[],total:0});
  private unsubscribeActivities?: () => void;

  constructor(private service: ActivityService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (this.userKey) {
      if (this.unsubscribeActivities) {
        this.unsubscribeActivities();
      }
      const callback = (activities: {data:ActivityModel[],total:number}) => {
        this.activities.set(activities);
      };
      this.unsubscribeActivities = this.service.realtimeFetchAllActivities(this.userKey, callback);
    }
  }

  ngOnDestroy(): void {
    if (this.unsubscribeActivities) {
      this.unsubscribeActivities();
    }
  }
}
