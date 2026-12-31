import unittest
from pathlib import Path
from unittest.mock import patch
from scripts.portfolio import convert
ROOT = Path(__file__).resolve().parents[1]

def sample():
    def row(n, *values):
        return n, dict(zip('ABCDE', values))
    return {
        'Performance': [row(1,'Date','Portfolio index','Benchmark index'),row(2,'2025-01-01',100,100),row(3,'2025-02-01',120,105),row(4,'2025-03-01',108,110)],
        'Holdings': [row(1,'Company','Ticker','Sector','Weight (%)','Investment rationale'),row(2,'Cash','','Cash',100,'')],
        'Summary': [row(1,'Field','Value'),row(2,'Benchmark name','Example TRI'),row(3,'Holdings as of','2025-03-01')],
    }

class PortfolioTests(unittest.TestCase):
    def test_actual_workbook(self):
        result = convert(ROOT/'data/Portfolio.xlsx')
        self.assertIn('performance', result)
    def test_metrics(self):
        with patch('scripts.portfolio.workbook',return_value=sample()):
            d=convert(None)
            self.assertAlmostEqual(d['benchmarkReturn'],10)
            self.assertAlmostEqual(d['drawdown'],-10)
            self.assertAlmostEqual(d['performance'][-1]['portfolio'],108)
            self.assertIsNone(d['xirr'])
    def test_invalid_weights(self):
        b=sample(); b['Holdings'][1][1]['D']=80
        with patch('scripts.portfolio.workbook',return_value=b):
            with self.assertRaisesRegex(ValueError,'100%'): convert(None)
    def test_duplicate_dates(self):
        b=sample(); b['Performance'][2][1]['A']='2025-01-01'
        with patch('scripts.portfolio.workbook',return_value=b):
            with self.assertRaisesRegex(ValueError,'Duplicate'): convert(None)
