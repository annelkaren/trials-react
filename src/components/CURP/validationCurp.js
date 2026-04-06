export const validateCurp = (curp) => {
    const regex = /^[A-Z][AEIOU][A-Z][A-Z]\d{6}[HM][A-Z]{2}[A-Z]{3}[A-Z0-9]{2}$/;
    return regex.test(curp);
};
