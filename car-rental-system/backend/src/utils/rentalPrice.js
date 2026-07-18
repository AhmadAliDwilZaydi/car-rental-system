function calculateRentalPrice(dailyPrice, rentDate, returnDate) {
  const start = new Date(rentDate).getTime();
  const end = new Date(returnDate).getTime();

  const ms = end - start;
  const days = Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));

  return days * Number(dailyPrice);
}

module.exports = {
  calculateRentalPrice
};
