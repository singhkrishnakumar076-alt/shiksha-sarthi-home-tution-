export const lessons = [
  [
    "Adding numbers",
    "Count on from the bigger number. Each step adds one.",
    "Start at 5. Count 6, 7, 8. So 5 + 3 = 8.",
    "You have 6 pencils and get 3 more. How many now?",
    "9 pencils",
  ],
  [
    "Place value",
    "Read a two-digit number as groups of ten and leftover ones.",
    "47 has 4 tens and 7 ones. 40 + 7 = 47.",
    "Write 83 as tens and ones.",
    "8 tens and 3 ones",
  ],
  [
    "Multiplication",
    "Multiply to count equal groups. Add the same amount once for each group.",
    "4 bags with 3 apples each give 3 + 3 + 3 + 3 = 12.",
    "How many wheels on 5 bicycles?",
    "5 x 2 = 10 wheels",
  ],
  [
    "Fractions",
    "The denominator counts equal parts in a whole. The numerator counts the parts selected.",
    "Colour 3 of 8 equal parts. The coloured fraction is 3/8.",
    "You eat 2 of 6 equal slices. What fraction remains?",
    "4/6 or 2/3",
  ],
  [
    "Perimeter",
    "Add all side lengths to find the distance around a shape. A rectangle has two pairs of equal sides.",
    "A 6 cm by 4 cm rectangle has perimeter 2 x (6 + 4) = 20 cm.",
    "Find the perimeter of a square with side 7 m.",
    "4 x 7 = 28 m",
  ],
  [
    "Integers",
    "On a number line, adding a positive number moves you right. Subtracting a positive number moves you left.",
    "Start at -3 and move 5 places right to reach 2.",
    "The temperature is 4 degrees. It falls by 9 degrees. What is it now?",
    "4 - 9 = -5 degrees",
  ],
  [
    "Simple equations",
    "Keep both sides equal. Undo addition or subtraction first, then multiplication or division.",
    "3x + 4 = 19. Subtract 4 to get 3x = 15. Divide by 3 to get x = 5.",
    "Solve 4x - 7 = 21.",
    "4x = 28, so x = 7",
  ],
  [
    "Percent change",
    "Divide the change by the original amount and multiply by 100.",
    "A rise from 50 to 60 is a change of 10. (10/50) x 100 = 20%.",
    "A book priced at Rs 200 now costs Rs 170. Find the discount percentage.",
    "(30/200) x 100 = 15%",
  ],
  [
    "Coordinate geometry",
    "An ordered pair (x, y) tells you the horizontal position first and the vertical position second.",
    "For (-2, 3), move 2 units left and 3 up from the origin. This is quadrant II.",
    "Which quadrant contains (4, -5)?",
    "Quadrant IV",
  ],
  [
    "Quadratic equations",
    "For a monic quadratic, look for two numbers with sum equal to the coefficient of x and product equal to the constant.",
    "x^2 - 5x + 6 = (x - 2)(x - 3). Setting the product to zero gives roots 2 and 3.",
    "Solve x^2 - 7x + 12 = 0.",
    "(x - 3)(x - 4) = 0, so x = 3 or 4",
  ],
  [
    "Arithmetic progressions",
    "Consecutive terms differ by a constant d. With first term a, term n equals a + (n - 1)d.",
    "For 2, 5, 8, ... the 10th term is 2 + 9 x 3 = 29.",
    "Find term 15 of 7, 11, 15, ...",
    "7 + 14 x 4 = 63",
  ],
  [
    "Differentiation",
    "The derivative gives the instantaneous rate of change. For a positive integer n, the derivative of x^n is n times x^(n-1).",
    "If f(x) = 3x^2 + 5x + 8, then f'(x) = 6x + 5. The constant contributes zero.",
    "Find the slope of y = x^3 at x = 2.",
    "3x^2 at x = 2 gives 12",
  ],
];
export async function pdf(n) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF(),
    [title, ...items] = lessons[n - 1];
  doc
    .setFillColor("#09255d")
    .rect(0, 0, 210, 49, "F")
    .setTextColor("#ffffff")
    .setFontSize(14)
    .text(
      "Shiksha Sarthi Home Tuition    /    Class " + n + "    /    Mathematics",
      17,
      18,
    )
    .setFontSize(25)
    .text(title, 17, 36);
  items.forEach((t, i) => {
    let y = 69 + i * 48;
    doc
      .setTextColor("#b72b28")
      .setFontSize(15)
      .text(
        ["Key idea", "Worked example", "Try it yourself", "Check your answer"][
          i
        ],
        18,
        y,
      )
      .setTextColor("#09255d")
      .setFontSize(13)
      .text(doc.splitTextToSize(t, 170), 18, y + 11);
  });
  doc.text("Naini, Prayagraj     |     63925 04376", 18, 280);
  doc.save("Class-" + n + "-" + title + ".pdf");
}
