import {
  field,
  type Calculator,
  type Row,
  type Values,
} from "./measurement.ts";
export function mileage(v: Values) {
  let distance = 0,
    fuel = 0;
  for (let n = 1; n <= v.count; n++) {
    distance += v["miles" + n];
    fuel += v["fuel" + n];
  }
  const miles = distance / (v.units === 3 ? 1.609344 : 1),
    litres = fuel * [0, 3.785411784, 4.54609, 1, 1][v.units];
  return {
    miles,
    litres,
    fuel,
    us: v.units === 1 ? miles / fuel : (miles * 3.785411784) / litres,
  };
}
export default {
  prompt: "How far did you drive per unit of fuel?",
  core: 18,
  hint: "Start full. Record distance since the previous fill and fuel added. End full. Enter all intervals in the same units.",
  fields: [
    field("units", "Log units", 1, "", {
      choices: [
        [1, "Miles and US gallons"],
        [2, "Miles and UK gallons"],
        [3, "Kilometres and litres"],
        [4, "Miles and litres"],
      ],
    }),
    field("count", "Intervals", 1, "", { choices: Array.from({length:8},(_,i)=>[i+1,String(i+1)] as const) }),
    ...Array.from({ length: 8 }, (_, i) => [
      field("miles" + (i + 1), "Distance " + (i + 1), i ? NaN : 300, "", {
        visible: (v) => v.count > i,
      }),
      field("fuel" + (i + 1), "Fuel added " + (i + 1), i ? NaN : 10, "", {
        visible: (v) => v.count > i,
      }),
    ]).flat(),
  ],
  formula:
    "Divide total distance by total fuel rather than averaging individual MPG readings. One mile is 1.609344 km. One US gallon is 3.785411784 litres and one imperial gallon is 4.54609 litres.",
  limit:
    "Changing log units converts the entries. Include all fuel added between full tanks. Odometer error and inconsistent fill levels affect the result.",
  source: [
    "FuelEconomy.gov · calculating mileage",
    "https://www.fueleconomy.gov/mpg/MPG.do?action=calcMPG",
  ],
  references: [
    [
      "UK government · conversion factors",
      "https://assets.publishing.service.gov.uk/media/64f5f3e4a78c5f000dc6f4ec/DUKES_2023_Annexes_A-J.pdf#page=10",
    ],
  ],
  calculate(v) {
    const { miles, litres, fuel, us } = mileage(v),
      km = miles * 1.609344;
    const results: Row[] = [
      ["US miles per gallon", us, "US mpg"],
      ["Imperial miles per gallon", (miles * 4.54609) / litres, "UK mpg"],
      ["Fuel per 100 km", (100 * litres) / km, "L/100 km"],
      ["Kilometres per litre", km / litres, "km/L"],
    ];
    return {
      headline: results.splice([0, 0, 1, 2, 1][v.units], 1)[0],
      rows: [
        ...results,
        ["Distance logged", km, "km"],
        ["Fuel used", litres, "L"],
      ],
      split:
        v.count > 1
          ? {
              label: "Fuel by interval",
              parts: Array.from(
                { length: v.count },
                (_, i) =>
                  [
                    "Fill " + (i + 1),
                    (v["fuel" + (i + 1)] * litres) / fuel,
                    "L",
                  ] as Row,
              ),
            }
          : undefined,
      action:
        "Compare like driving conditions. Use this combined economy in Fuel Cost to price a future trip.",
    };
  },
} satisfies Calculator;
