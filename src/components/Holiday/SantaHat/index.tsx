type SantaHatProps = {
  className?: string;
};

/**
 * A small Santa hat, drawn to sit on the S of the SDSC logo. The fur is
 * outlined so it still reads against the white navbar.
 */
const SantaHat = ({ className }: SantaHatProps) => (
  <svg
    aria-hidden
    viewBox="0 0 42 34"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5 26C6 15 13 6 23 4c7-1.2 12 2 13.5 8.5-3-3-7.5-3-10 0.5 2 4 3 9 3.5 14Z"
      fill="#d6283a"
    />
    <path
      d="M18 26c2.5-8 5.5-13 8.5-14 2 4 3 9 3.5 14Z"
      fill="#a81b2c"
      opacity="0.6"
    />
    <rect
      x="2"
      y="23.5"
      width="31"
      height="8.5"
      rx="4.25"
      fill="#fff"
      stroke="#d8d0dc"
    />
    <circle cx="36.3" cy="13.6" r="3.9" fill="#fff" stroke="#d8d0dc" />
  </svg>
);

export default SantaHat;
