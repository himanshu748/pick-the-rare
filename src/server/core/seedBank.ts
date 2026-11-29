import seedInput from '../../../content/seed_questions.json';
import { checkBank } from '../../shared/bank';

export const seedBank = checkBank(seedInput);
