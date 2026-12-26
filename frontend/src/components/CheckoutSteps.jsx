import { Link } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';

const CheckoutSteps = ({ step1, step2, step3, step4 }) => {
  const steps = [
    { name: 'Sign In', active: step1, link: '/login' },
    { name: 'Shipping', active: step2, link: '/shipping' },
    { name: 'Payment', active: step3, link: '/payment' },
    { name: 'Place Order', active: step4, link: '/placeorder' },
  ];

  return (
    <div className="flex items-center justify-center mb-12 max-w-2xl mx-auto">
      {steps.map((step, index) => (
        <div key={step.name} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center group relative">
            {step.active ? (
              <Link to={step.link} className="flex flex-col items-center">
                <CheckCircle2 className="h-8 w-8 text-primary-600 mb-2" />
                <span className="text-xs font-bold text-primary-600 absolute -bottom-6 whitespace-nowrap">{step.name}</span>
              </Link>
            ) : (
              <div className="flex flex-col items-center opacity-30">
                <Circle className="h-8 w-8 text-slate-400 mb-2" />
                <span className="text-xs font-bold text-slate-400 absolute -bottom-6 whitespace-nowrap">{step.name}</span>
              </div>
            )}
          </div>
          {index < steps.length - 1 && (
            <div className={`h-1 flex-grow mx-4 rounded-full ${steps[index + 1].active ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-600'}`}></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CheckoutSteps;
