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
        // const event = this.schedulerPro.eventStore.allRecords.filter(e => e.id === "8f6a1972-9672-4bf8-9671-d7f4c9a4d1f3")[0] as EventModel;
        const event = this.selectedEvent;

        if (!event) {
            console.error('No event selected');
            return;
        }

        const eventDuration = event.duration;

        let eventToSplit: EventModel | EventSegmentModel;
        eventToSplit = event.lastSegment ? event.lastSegment : event;

        const selectedEntryFinishDate = new Date('2025-03-10T09:00:00Z');

        let previousSegmentDuration: number;
        let lastSegmentDuration: number;

        if (eventToSplit instanceof EventModel) {
            previousSegmentDuration = (eventDuration * this.inputValue) / 100;
            lastSegmentDuration = eventDuration - previousSegmentDuration;
        } else {
            // EventSegmentModel
            const previousCumulativeDuration = event.segments
                .slice(0, event.segments.length - 1)
                .reduce((acc, segment) => acc + DateHelper.as('h', segment.duration, segment.durationUnit), 0);

            const remainingDuration = eventDuration - previousCumulativeDuration;

            previousSegmentDuration = (eventDuration * this.inputValue) / 100 - previousCumulativeDuration;
            lastSegmentDuration = remainingDuration - previousSegmentDuration;
        }

        // We create a dummy event to take advantage of Bryntum's working time calculation.
        // This dummy event endDate will be used as the split point for the original event.
        const dummyEvent = new EventModel();
        dummyEvent.startDate = eventToSplit.startDate;
        dummyEvent.duration = previousSegmentDuration;
        dummyEvent.durationUnit = event.durationUnit;
        await this.schedulerPro.project.eventStore.addAsync(dummyEvent);
        await dummyEvent.setStartDate(eventToSplit.startDate as Date);

        const splitDate =
            (dummyEvent.endDate as Date) > selectedEntryFinishDate
                ? selectedEntryFinishDate
                : (dummyEvent.endDate as Date);

        if (splitDate > event.startDate && splitDate < event.endDate) {
            const splitResult = await event.splitToSegments(splitDate as Date, 0, event.durationUnit);
            event.draggable = event.resizable = false;

            if (splitResult.rejectedWith) {
                alert('Event split rejected: ' + splitResult.rejectedWith);
                return;
            }

            const lastSegment = event.segments[event.segments.length - 1];
            lastSegment.name = event.name;
            lastSegment.setDuration((lastSegmentDuration * 2) / 2, event.durationUnit);
            lastSegment.setStartDate(selectedEntryFinishDate);

            this.schedulerPro.project.eventStore.remove(dummyEvent);

            await this.schedulerPro.project.commitAsync();
        }
    }
}
