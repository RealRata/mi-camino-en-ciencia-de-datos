// Compilar: g++ -std=c++17 -O2 -Wall -Wextra estadistica_basica.cpp -o estadistica
// Calcula media, mediana y rango de una muestra numérica.
#include <algorithm>
#include <iostream>
#include <vector>
#include <numeric>
int main(){
    std::vector<double> x; double v;
    std::cout << "Introduce números (termina con una letra): ";
    while(std::cin>>v) x.push_back(v);
    if(x.empty()){std::cerr<<"No hay datos.\n";return 1;}
    std::sort(x.begin(),x.end());
    double media=std::accumulate(x.begin(),x.end(),0.0)/x.size();
    double mediana=x.size()%2?x[x.size()/2]:(x[x.size()/2-1]+x[x.size()/2])/2;
    std::cout<<"n="<<x.size()<<" media="<<media<<" mediana="<<mediana
             <<" rango="<<x.back()-x.front()<<'\n';
}
