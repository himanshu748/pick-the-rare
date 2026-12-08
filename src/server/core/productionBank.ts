import productionInput from '../../../content/questions-production.json';
import { checkBank } from '../../shared/bank';

export const productionBank = checkBank(productionInput);
