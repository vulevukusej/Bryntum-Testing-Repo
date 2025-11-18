import { AfterViewInit, Component, ElementRef, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { schedulerProProps } from './app.config';
import { CalendarEditor, EventModel, EventSegmentModel, SchedulerPro } from '@bryntum/schedulerpro-thin';
import { BryntumSchedulerProComponent } from '@bryntum/schedulerpro-angular-thin';
import { DateHelper } from '@bryntum/core-thin';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class AppComponent implements OnInit, AfterViewInit {
    @ViewChild('schedulerPro', { static: false })
    schedulerComponent!: BryntumSchedulerProComponent;

    rootElement: any;
    schedulerPro: SchedulerPro;
    calendarEditor: CalendarEditor;
    schedulerProProps = schedulerProProps;

    inputValue: number = 10;
    selectedEvent: EventModel | undefined;

    constructor(private elRef: ElementRef<HTMLElement>) {}

    ngOnInit(): void {
        document.fonts.add(new FontFace('FontAwesome6Free', `url(assets/fonts/fa-solid-900.woff2)`));
        this.rootElement = this.elRef.nativeElement.shadowRoot;
    }

    ngAfterViewInit(): void {
        this.schedulerPro = this.schedulerComponent.instance;

        this.schedulerPro.project.on('load', () => {
            this.schedulerPro.features.tree.expandOrCollapseAll(false);
        });

        this.schedulerPro.on('eventSelectionChange', (e: any) => {
            const selectedEvent = this.schedulerPro.selectedEvents as EventModel[];

            if (selectedEvent.length) {
                this.selectedEvent = selectedEvent[0];
            }
        });
    }

    async Split() {
        await this.Split2(new Date('2025-02-03T08:00:00.000Z'), new Date("2025-02-03T08:00:00.000Z"), 70.8);

        await this.schedulerPro.project.commitAsync();
        
        await this.Split2(new Date("2025-02-10T08:00:00.000Z"), new Date("2025-02-10T08:00:00.000Z"), 17.894000000000005);
    }

    async Split2(splitDate: Date, startDateLastSegment: Date, lastSegmentDuration: number) {
        // const event = this.schedulerPro.eventStore.allRecords.filter(e => e.id === "8f6a1972-9672-4bf8-9671-d7f4c9a4d1f3")[0] as EventModel;
        const event = this.selectedEvent;

        if (!event) {
            console.error('No event selected');
            return;
        }

        await event.splitToSegments(splitDate, 0, event.durationUnit);
        await this.schedulerPro.project.commitAsync();

        const lastSegment = event.segments[event.segments.length - 1];
        lastSegment.name = event.name;
        lastSegment.setStartDate(startDateLastSegment);

        await this.schedulerPro.project.commitAsync();

        await event.setDuration(event.duration - (lastSegment.duration - lastSegmentDuration), event.durationUnit);
    }
}
