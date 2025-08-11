import { useEffect, useMemo, useState } from 'react';
import './ReactUniCalendar.css';
import { useTranslator, type LangCode } from './lang';

type DayType = {
    day: number;
    isCurrentMonth: boolean;
};

export interface CalendarInterface {
    year: number;
    month: number;
    day: number;
    getDaysInMonth(year: number, month: number): number;
    toGregorian(year: number, month: number, day: number): { gyear: number, gmonth: number, gday: number };
    getWeekDays(): string[];
    formatNumber(value: number | string): string;
    getStartYear(): number;
    getEndYear(): number;
    getMonths(): string[];
}

class GregorianCalendar implements CalendarInterface {
    year: number;
    month: number;
    day: number;

    constructor() {
        const today = new Date();
        this.year = today.getFullYear();
        this.month = today.getMonth() + 1;
        this.day = today.getDate();
    }

    getDaysInMonth(year: number, month: number): number {
        return new Date(year, month, 0).getDate();
    }

    toGregorian(year: number, month: number, day: number) {
        return { gyear: year, gmonth: month, gday: day };
    }

    getWeekDays(): string[] {
        return ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    }

    formatNumber(value: number | string): string {
        return value.toString();
    }

    getStartYear() {
        return this.year - 100;
    }

    getEndYear() {
        return this.year;
    }

    getMonths() {
        return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
}

const ReactUniCalendar = ({ lang = "en", classDate = GregorianCalendar, onSelectDay, active }: { lang?: LangCode, classDate?: new () => CalendarInterface, onSelectDay?: (year: number, month: number, day: number) => void, active?: string }) => {
    const dateClass = useMemo(() => new classDate(), [classDate]);

    const year = dateClass?.year;
    const month = dateClass?.month;
    const day = dateClass?.day;

    const [tab, setTab] = useState(1);

    useEffect(() => {

        const year = dateClass?.year;
        const month = dateClass?.month;

        setCurrentYear(year);
        setCurrentMonth(month);

        setTab(1);
    }, [classDate, dateClass?.month, dateClass?.year]);

    const getMonthDays = (year: number, month: number) => {
        const { gyear, gmonth } = dateClass.toGregorian(year, month, 1);
        const firstDay = new Date(gyear, gmonth - 1, 1).getDay();
        const daysInMonth = dateClass?.getDaysInMonth(year || 0, month || 0);

        const days: DayType[] = [];
        for (let i = 0; i < (firstDay + 1) % 7; i++) {
            days.push({ day: 0, isCurrentMonth: false });
        }

        for (let i = 1; i <= (daysInMonth || 0); i++) {
            days.push({ day: i, isCurrentMonth: true });
        }

        return days;
    }

    const getYears = () => {
        const years: number[] = [];
        for (let i = dateClass?.getStartYear(); i <= dateClass?.getEndYear(); i++) {
            years.push(i);
        }
        return years;
    }

    const [currentYear, setCurrentYear] = useState<number>(year ?? 0);
    const [currentMonth, setCurrentMonth] = useState<number>(month ?? 0);

    const days = getMonthDays(currentYear, currentMonth);

    const nextMonth = () => {
        if (currentMonth === 12) {
            setCurrentMonth(1);
            setCurrentYear(y => y + 1);
        } else {
            setCurrentMonth(m => m + 1);
        }
    };

    const prevMonth = () => {
        if (currentMonth === 1) {
            setCurrentMonth(12);
            setCurrentYear(y => y - 1);
        } else {
            setCurrentMonth(m => m - 1);
        }
    };


    let aday: string, amonth: string, ayear: string;
    if (active) {
        [ayear, amonth, aday] = active.split("/");
    }

    const t = useTranslator(lang);

    return (
        <div className={`react-uni-calendar ${lang}`}>
            <div className="react-uni-calendar-nav">
                <button onClick={prevMonth}>{t('Prev')}</button>
                <span className="text-center"><button onClick={() => setTab(tab !== 2 ? 2 : 1)}>{dateClass?.formatNumber(currentYear)}</button> / <button onClick={() => setTab(tab !== 3 ? 3 : 1)}>{dateClass?.formatNumber(currentMonth.toString().padStart(2, '0'))}</button></span>
                <button onClick={nextMonth}>{t('Next')}</button>
            </div>

            {tab === 1 && <div className="react-uni-calendar-days">
                {dateClass?.getWeekDays()?.map(day => (
                    <div key={day} className="react-uni-calendar-item days-of-week">{day}</div>
                ))}

                {days?.map((d, i) => {
                    const isToday =
                        d.day === day &&
                        currentMonth === month &&
                        currentYear === year;

                    const isActive = parseInt(aday) === d.day && parseInt(amonth) === currentMonth && parseInt(ayear) === currentYear
                    return <button
                        type="button"
                        onClick={() => onSelectDay && onSelectDay(currentYear, currentMonth, d.day)}
                        key={i}
                        className={`react-uni-calendar-item ${isToday ? 'active' : ''} ${isActive ? 'active-selected' : ''}`}
                    >
                        {d.day ? dateClass?.formatNumber(d.day) : ''}
                    </button>
                })}
            </div>}

            {tab === 2 && <div className="react-uni-calendar-years scrollable">
                {getYears()?.map((year) => {
                    return <button onClick={() => { setCurrentYear(year); setTab(1) }}>{dateClass?.formatNumber(year)}</button>
                })}
            </div>}

            {tab === 3 && <div className="react-uni-calendar-months scrollable">
                {dateClass?.getMonths()?.map((month, index) => {
                    return <button onClick={() => { setCurrentMonth(index + 1); setTab(1) }}>{month}</button>
                })}
            </div>}
        </div>
    );
};

export default ReactUniCalendar;
