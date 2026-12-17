import { field, wholePacks, price, type Calculator } from './measurement.ts';

export default {
  prompt: 'How much cement should I buy for a measured batch yield?',
  core: 4,
  fields: [
    field('volume', 'Finished concrete needed', 1, 'volume'),
    field('batch', 'Measured fresh volume per batch', 3, 'batchVolume'),
    field('cement', 'Cement per trial batch', 47, 'weight'),
    field('bag', 'Cement bag weight', 94, 'weight'),
    field('reserve', 'Extra finished volume', 5, '%', { zero: true, max: 100 }),
    price('Price per cement bag', 15)],
  formula: 'Divide finished volume including reserve by measured batch yield. Round to whole batches, multiply by cement mass and round up to bags.',
  limit: 'Use your approved mix and measured yield. Example inputs are arithmetic only. Cement is a binder, not premixed concrete. No strength, water ratio or structural approval is implied.',
  source: ['American Concrete Institute · batch yield', 'https://www.concrete.org/frequentlyaskedquestions.aspx?faqid=781'],
  calculate(v) {
    const target = v.volume * (1 + v.reserve / 100);
    const exact = target * 27 / v.batch;
    const batches = wholePacks(exact);
    const mass = v.cement * batches;
    const bags = wholePacks(mass / v.bag);
    return {
      headline: ['Cement bags for whole batches', bags, ''],
      rows: [['Batches including reserve', batches, ''], ['Finished volume', batches * v.batch / 27, 'volume'],
        ['Extra above target with reserve', Math.max(0, batches * v.batch / 27 - target), 'volume'],
        ['Cement used', mass, 'weight'], ['Unused cement', Math.max(0, bags * v.bag - mass), 'weight'],
        ['Cement purchase', bags * v.price, 'money']],
      action: 'Confirm the trial yield before ordering. Keep the approved proportions for every batch.',
    };
  },
} satisfies Calculator;
