import { useEffect, useState } from 'react';

// The holiday dressing (snow on the home hero, a hat on the logo, the
// greeting) is shown from December 1 through Twelfth Night, January 6. The
// site is built once and served as static files, so the check runs in the
// reader's browser against their own calendar: it switches itself on and off
// each year without a rebuild.
const START = { month: 11, day: 1 }; // December 1 (months count from 0)
const END = { month: 0, day: 6 }; // January 6

const isHolidaySeason = (date: Date = new Date()) => {
  const month = date.getMonth();
  const day = date.getDate();
  return (
    (month === START.month && day >= START.day) ||
    (month === END.month && day <= END.day)
  );
};

/**
 * Whether the holiday dressing is on. False on the server and on the first
 * client render, so the static HTML and hydration agree, then decided once the
 * page has mounted.
 */
const useHolidaySeason = () => {
  const [isHoliday, setIsHoliday] = useState(false);

  useEffect(() => {
    setIsHoliday(isHolidaySeason());
  }, []);

  return isHoliday;
};

export { isHolidaySeason, useHolidaySeason };
