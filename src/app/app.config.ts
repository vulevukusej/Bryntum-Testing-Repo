import { StringHelper } from "@bryntum/core-thin";
import { BryntumSchedulerProProps } from "@bryntum/schedulerpro-angular-thin";
import { SchedulerPro } from "@bryntum/schedulerpro-thin";
import { Pan } from '@bryntum/scheduler-thin';
void Pan;

export const schedulerProProps: BryntumSchedulerProProps = {
    treeFeature: true,
    panFeature: true,
    rowReorderFeature: true,
    dependenciesFeature: {
        // Rounded line joints
        radius: 10,
        // Easier to click on lines
        clickWidth: 5,
        // Highlight dependency lines when hovering over an event
        highlightDependenciesOnEventHover: true
    },
    project: {
        loadUrl: 'assets/data/data.json',
        autoLoad: true,
    },

    rowHeight: 30,
    barMargin: 0,

    columns: [
        {
            text: "Resource",
            field: "name",
            type: "tree",
            width: 200
        },
        {
            text: "Tasks",
            field: "events.length",
            width: 70,
            align: "right",
            editor: false
        },
        {
            text: "Color",
            field: "eventColor",
            width: 90,
            htmlEncode: false,
            renderer: ({ record }: any) =>
                `<div class="color-box b-sch-${record.eventColor ?? ""}"></div>${StringHelper.capitalize(record.eventColor ?? "")}`,
            editor: {
                type: "combo",
                items: SchedulerPro.eventColors,
                editable: false,
                listItemTpl: ({ value }: any) => `<div class="color-box b-sch-${value}"></div><div>${value}</div>`
            }
        }
    ],

};