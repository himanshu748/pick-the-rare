import input from '../../../content/playtest_questions.json';
import { checkBank } from '../../shared/bank';

export const privatePlaytestSubreddit = 'pick_the_rare_dev';
export const playtestPool = checkBank(input);
